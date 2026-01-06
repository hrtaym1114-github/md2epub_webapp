const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// アップロード用ディレクトリの作成
const uploadDir = path.join(__dirname, 'uploads');
const outputDir = path.join(__dirname, 'outputs');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// Multer設定（ファイルアップロード）
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Markdownファイルのみ許可
    const allowedExtensions = ['.md', '.markdown', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Markdownファイル（.md, .markdown, .txt）のみアップロード可能です'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB制限
  }
});

// 静的ファイル配信
app.use(express.static(path.join(__dirname, 'public')));

// EPUB変換API
app.post('/api/convert', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'ファイルがアップロードされていません' });
  }

  const inputPath = req.file.path;
  const originalName = path.parse(req.file.originalname).name;
  const outputFileName = `${uuidv4()}-${originalName}.epub`;
  const outputPath = path.join(outputDir, outputFileName);

  // EPUBメタデータオプション
  const title = req.body.title || originalName;
  const author = req.body.author || '';
  const language = req.body.language || 'ja';
  const coverImage = req.body.coverImage || '';

  // Pandocコマンド構築
  let pandocCmd = `pandoc "${inputPath}" -o "${outputPath}" --metadata title="${title}"`;
  
  if (author) {
    pandocCmd += ` --metadata author="${author}"`;
  }
  
  pandocCmd += ` --metadata lang="${language}"`;
  pandocCmd += ' --toc --toc-depth=3';  // 目次生成
  pandocCmd += ' --epub-chapter-level=2';  // 章レベル設定

  console.log('Executing:', pandocCmd);

  exec(pandocCmd, { maxBuffer: 50 * 1024 * 1024 }, (error, stdout, stderr) => {
    // 入力ファイルの削除（クリーンアップ）
    fs.unlink(inputPath, (err) => {
      if (err) console.error('Failed to delete input file:', err);
    });

    if (error) {
      console.error('Pandoc error:', stderr);
      return res.status(500).json({ 
        error: 'EPUB変換に失敗しました', 
        details: stderr 
      });
    }

    // 成功時：ダウンロードURLを返す
    res.json({
      success: true,
      message: 'EPUB変換が完了しました',
      downloadUrl: `/api/download/${outputFileName}`,
      fileName: `${originalName}.epub`
    });
  });
});

// EPUBダウンロードAPI
app.get('/api/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(outputDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'ファイルが見つかりません' });
  }

  // ダウンロード後にファイルを削除（遅延削除）
  res.download(filePath, filename.replace(/^[a-f0-9-]+-/, ''), (err) => {
    if (err) {
      console.error('Download error:', err);
    }
    // ダウンロード完了後にファイル削除
    setTimeout(() => {
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error('Failed to delete output file:', unlinkErr);
      });
    }, 5000);
  });
});

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', pandocVersion: 'checking...' });
  
  exec('pandoc --version | head -1', (error, stdout) => {
    if (error) {
      return res.json({ status: 'ok', pandocVersion: 'unknown' });
    }
  });
});

// 古いファイルの定期クリーンアップ（1時間以上前のファイルを削除）
const cleanupOldFiles = () => {
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  
  [uploadDir, outputDir].forEach(dir => {
    fs.readdir(dir, (err, files) => {
      if (err) return;
      files.forEach(file => {
        const filePath = path.join(dir, file);
        fs.stat(filePath, (statErr, stats) => {
          if (statErr) return;
          if (stats.mtimeMs < oneHourAgo) {
            fs.unlink(filePath, () => {});
          }
        });
      });
    });
  });
};

// 30分ごとにクリーンアップ実行
setInterval(cleanupOldFiles, 30 * 60 * 1000);

// サーバー起動
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 MD to EPUB Converter is running at http://localhost:${PORT}`);
  console.log(`📁 Upload directory: ${uploadDir}`);
  console.log(`📦 Output directory: ${outputDir}`);
});
