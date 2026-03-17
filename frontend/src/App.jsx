import { useState } from 'react'
import * as Diff from 'diff'

function App() {
  const [fileA, setFileA] = useState(null)
  const [fileB, setFileB] = useState(null)
  const [textA, setTextA] = useState('')
  const [textB, setTextB] = useState('')
  const [mode, setMode] = useState('line')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  // 处理文件上传
  const handleFileUpload = async (e, setFile, setText) => {
    const file = e.target.files[0]
    if (!file) return

    setFile(file)

    // 如果是文本文件，读取内容
    if (file.name.endsWith('.txt')) {
      const text = await file.text()
      setText(text)
    } else {
      // 其他格式需要调用 API 解析
      setLoading(true)
      try {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        })

        if (!response.ok) {
          throw new Error('文件上传失败')
        }

        const data = await response.json()
        setText(data.text)
      } catch (error) {
        alert('文件解析失败: ' + error.message)
      } finally {
        setLoading(false)
      }
    }
  }

  // 执行比对
  const handleDiff = async () => {
    if (!textA || !textB) {
      alert('请先上传两个文档')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/diff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text_a: textA,
          text_b: textB,
          mode: mode
        })
      })

      if (!response.ok) {
        throw new Error('比对失败')
      }

      const data = await response.json()
      setResult(data)
    } catch (error) {
      alert('比对失败: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // 下载报告
  const handleDownload = () => {
    if (!result) return

    // 生成 HTML 报告
    const html = generateReportHTML(result, mode)
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'diff_report.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  // 生成报告 HTML
  const generateReportHTML = (result, mode) => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>DocDiff 报告</title>
  <style>
    body { font-family: sans-serif; padding: 2rem; }
    .stats { display: flex; gap: 2rem; margin-bottom: 2rem; }
    .stat { padding: 1rem; background: #f5f5f5; border-radius: 8px; }
    .additions { color: green; }
    .deletions { color: red; }
    .diff-line { padding: 0.25rem; font-family: monospace; }
    .diff-added { background: #dcfce7; }
    .diff-removed { background: #fee2e2; }
  </style>
</head>
<body>
  <h1>DocDiff 比对报告</h1>
  <div class="stats">
    <div class="stat">新增: <span class="additions">${result.stats.additions}</span></div>
    <div class="stat">删除: <span class="deletions">${result.stats.deletions}</span></div>
    <div class="stat">未变: ${result.stats.unchanged}</div>
  </div>
  <h2>差异详情</h2>
  ${result.html || ''}
</body>
</html>
    `
  }

  // 本地比对 (前端 JS)
  const handleLocalDiff = () => {
    if (!textA || !textB) {
      alert('请先输入两个文档的内容')
      return
    }

    const diffMode = mode === 'word' ? 'words' : 'lines'
    const changes = Diff.diffLines(textA, textB)

    const additions = changes.filter(c => c.added).reduce((acc, c) => acc + c.count, 0)
    const deletions = changes.filter(c => c.removed).reduce((acc, c) => acc + c.count, 0)
    const unchanged = changes.filter(c => !c.added && !c.removed).reduce((acc, c) => acc + c.count, 0)

    setResult({
      stats: { additions, deletions, unchanged },
      changes: changes
    })
  }

  return (
    <div className="container">
      <header className="header">
        <h1>📄 DocDiff Online</h1>
        <p>快速比对两份文档的差异</p>
      </header>

      {/* 文件上传 */}
      <div className="upload-section">
        <div className="upload-card">
          <h3>📄 文档 A (原文)</h3>
          <div className="upload-area">
            <input
              type="file"
              className="file-input"
              id="fileA"
              accept=".txt,.docx,.pdf"
              onChange={(e) => handleFileUpload(e, setFileA, setTextA)}
            />
            <label htmlFor="fileA">
              点击上传或拖拽文件<br/>
              <small>支持 .txt, .docx, .pdf</small>
            </label>
          </div>
          {fileA && (
            <div className="file-info">
              ✅ {fileA.name}
            </div>
          )}
        </div>

        <div className="upload-card">
          <h3>📄 文档 B (新版)</h3>
          <div className="upload-area">
            <input
              type="file"
              className="file-input"
              id="fileB"
              accept=".txt,.docx,.pdf"
              onChange={(e) => handleFileUpload(e, setFileB, setTextB)}
            />
            <label htmlFor="fileB">
              点击上传或拖拽文件<br/>
              <small>支持 .txt, .docx, .pdf</small>
            </label>
          </div>
          {fileB && (
            <div className="file-info">
              ✅ {fileB.name}
            </div>
          )}
        </div>
      </div>

      {/* 手动输入文本 */}
      <div className="upload-section">
        <div className="upload-card">
          <h3>✏️ 文档 A 内容</h3>
          <textarea
            style={{ width: '100%', height: '200px', padding: '0.5rem' }}
            placeholder="或者直接粘贴文档 A 的内容..."
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
          />
        </div>
        <div className="upload-card">
          <h3>✏️ 文档 B 内容</h3>
          <textarea
            style={{ width: '100%', height: '200px', padding: '0.5rem' }}
            placeholder="或者直接粘贴文档 B 的内容..."
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
          />
        </div>
      </div>

      {/* 比对模式 */}
      <div className="mode-selector">
        <button
          className={`mode-btn ${mode === 'line' ? 'active' : ''}`}
          onClick={() => setMode('line')}
        >
          行级比对
        </button>
        <button
          className={`mode-btn ${mode === 'word' ? 'active' : ''}`}
          onClick={() => setMode('word')}
        >
          词级比对
        </button>
      </div>

      {/* 操作按钮 */}
      <div className="actions">
        <button
          className="btn btn-primary"
          onClick={handleLocalDiff}
          disabled={loading}
        >
          {loading ? '比对中...' : '🔍 开始比对'}
        </button>
        {result && (
          <button className="btn btn-secondary" onClick={handleDownload}>
            📥 下载报告
          </button>
        )}
      </div>

      {/* 结果展示 */}
      {result && (
        <div className="results-section">
          <div className="stats">
            <div className="stat-item">
              <div className="stat-value additions">+{result.stats.additions}</div>
              <div className="stat-label">新增</div>
            </div>
            <div className="stat-item">
              <div className="stat-value deletions">-{result.stats.deletions}</div>
              <div className="stat-label">删除</div>
            </div>
            <div className="stat-item">
              <div className="stat-value unchanged">{result.stats.unchanged}</div>
              <div className="stat-label">未变</div>
            </div>
          </div>

          <div className="diff-display">
            <div className="diff-panel">
              <h4>差异详情</h4>
              <div className="diff-content">
                {result.changes ? (
                  result.changes.map((change, i) => {
                    const lines = change.value.split('\n').filter(l => l)
                    return lines.map((line, j) => (
                      <div
                        key={`${i}-${j}`}
                        className={`diff-line ${
                          change.added ? 'diff-added' :
                          change.removed ? 'diff-removed' : ''
                        }`}
                      >
                        {change.added ? '+ ' : change.removed ? '- ' : '  '}
                        {line}
                      </div>
                    ))
                  })
                ) : result.html ? (
                  <div dangerouslySetInnerHTML={{ __html: result.html }} />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>DocDiff Online v1.0 - 无需注册，上传即用</p>
      </footer>
    </div>
  )
}

export default App
