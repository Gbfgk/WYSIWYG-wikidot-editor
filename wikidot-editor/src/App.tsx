import { useState, useCallback, useEffect, useRef } from 'react';
import './index.css';

// Wikidot syntax parser and converter
const WikidotParser = {
  // Convert Wikidot syntax to HTML
  wikidotToHtml: (wikidotText: string): string => {
    let html = wikidotText;
    
    // Headers
    html = html.replace(/^======\s*(.+?)\s*======$/gm, '<h6>$1</h6>');
    html = html.replace(/^=====\s*(.+?)\s*=====$/gm, '<h5>$1</h5>');
    html = html.replace(/^====\s*(.+?)\s*====$/gm, '<h4>$1</h4>');
    html = html.replace(/^===\s*(.+?)\s*===$/gm, '<h3>$1</h3>');
    html = html.replace(/^==\s*(.+?)\s*==$/gm, '<h2>$1</h2>');
    html = html.replace(/^=\s*(.+?)\s*=$/gm, '<h1>$1</h1>');
    
    // Bold and Italic
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<em>$1</em>');
    html = html.replace(/\/\/(.+?)\/\//g, '<em>$1</em>');
    
    // Code blocks
    html = html.replace(/\[\[code\]\]([\s\S]*?)\[\[\/code\]\]/g, '<pre><code>$1</code></pre>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    html = html.replace(/\[\[url\s*=\s*([^\]]+)\]\](.+?)\[\[\/url\]\]/g, '<a href="$1">$2</a>');
    
    // Images
    html = html.replace(/\[\[image\s*=\s*([^\]]+)\]\]/g, '<img src="$1" alt="image">');
    
    // Lists
    html = html.replace(/^\*\s+(.+?)$/gm, '<li>$1</li>');
    html = html.replace(/^#\s+(.+?)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
    
    // Blockquotes
    html = html.replace(/^\>\s+(.+?)$/gm, '<blockquote>$1</blockquote>');
    
    // Horizontal rule
    html = html.replace(/^----+$/gm, '<hr>');
    
    // Paragraphs
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p>(<h[1-6]>)/g, '$1');
    html = html.replace(/(<\/h[1-6]>)<\/p>/g, '$1');
    html = html.replace(/<p>(<ul>)/g, '$1');
    html = html.replace(/(<\/ul>)<\/p>/g, '$1');
    html = html.replace(/<p>(<pre>)/g, '$1');
    html = html.replace(/(<\/pre>)<\/p>/g, '$1');
    html = html.replace(/<p>(<blockquote>)/g, '$1');
    html = html.replace(/(<\/blockquote>)<\/p>/g, '$1');
    html = html.replace(/<p>(<hr>)<\/p>/g, '$1');
    
    return html;
  },
  
  // Convert HTML to Wikidot syntax
  htmlToWikidot: (html: string): string => {
    let wikidot = html;
    
    // Remove paragraph tags
    wikidot = wikidot.replace(/<\/p><p>/g, '\n\n');
    wikidot = wikidot.replace(/<p>/g, '');
    wikidot = wikidot.replace(/<\/p>/g, '');
    
    // Headers
    wikidot = wikidot.replace(/<h1>(.+?)<\/h1>/g, '= $1 =');
    wikidot = wikidot.replace(/<h2>(.+?)<\/h2>/g, '== $1 ==');
    wikidot = wikidot.replace(/<h3>(.+?)<\/h3>/g, '=== $1 ===');
    wikidot = wikidot.replace(/<h4>(.+?)<\/h4>/g, '==== $1 ====');
    wikidot = wikidot.replace(/<h5>(.+?)<\/h5>/g, '===== $1 =====');
    wikidot = wikidot.replace(/<h6>(.+?)<\/h6>/g, '====== $1 ======');
    
    // Bold and Italic
    wikidot = wikidot.replace(/<strong>(.+?)<\/strong>/g, '**$1**');
    wikidot = wikidot.replace(/<b>(.+?)<\/b>/g, '**$1**');
    wikidot = wikidot.replace(/<em>(.+?)<\/em>/g, '//$1//');
    wikidot = wikidot.replace(/<i>(.+?)<\/i>/g, '//$1//');
    wikidot = wikidot.replace(/<u>(.+?)<\/u>/g, '__$1__');
    
    // Code
    wikidot = wikidot.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, '[[code]]$1[[/code]]');
    wikidot = wikidot.replace(/<code>(.+?)<\/code>/g, '`$1`');
    
    // Links
    wikidot = wikidot.replace(/<a\s+href="([^"]+)">(.+?)<\/a>/g, '[[url=$1]]$2[[/url]]');
    
    // Images
    wikidot = wikidot.replace(/<img\s+src="([^"]+)"[^>]*>/g, '[[image=$1]]');
    
    // Lists - simplified conversion
    wikidot = wikidot.replace(/<ul>\s*<li>(.+?)<\/li>\s*<\/ul>/gs, '* $1');
    wikidot = wikidot.replace(/<ol>\s*<li>(.+?)<\/li>\s*<\/ol>/gs, '# $1');
    wikidot = wikidot.replace(/<li>(.+?)<\/li>/g, '* $1');
    
    // Blockquotes
    wikidot = wikidot.replace(/<blockquote>(.+?)<\/blockquote>/g, '> $1');
    
    // Horizontal rule
    wikidot = wikidot.replace(/<hr>/g, '----');
    
    // Clean up extra whitespace
    wikidot = wikidot.replace(/\n{3,}/g, '\n\n');
    
    return wikidot.trim();
  }
};

// Export functions
const ExportHandler = {
  // Export as Markdown
  exportAsMarkdown: (html: string): string => {
    let md = html;
    
    // Headers
    md = md.replace(/<h1>(.+?)<\/h1>/g, '# $1');
    md = md.replace(/<h2>(.+?)<\/h2>/g, '## $1');
    md = md.replace(/<h3>(.+?)<\/h3>/g, '### $1');
    md = md.replace(/<h4>(.+?)<\/h4>/g, '#### $1');
    md = md.replace(/<h5>(.+?)<\/h5>/g, '##### $1');
    md = md.replace(/<h6>(.+?)<\/h6>/g, '###### $1');
    
    // Bold and Italic
    md = md.replace(/<strong>(.+?)<\/strong>/g, '**$1**');
    md = md.replace(/<b>(.+?)<\/b>/g, '**$1**');
    md = md.replace(/<em>(.+?)<\/em>/g, '*$1*');
    md = md.replace(/<i>(.+?)<\/i>/g, '*$1*');
    
    // Links
    md = md.replace(/<a\s+href="([^"]+)">(.+?)<\/a>/g, '[$2]($1)');
    
    // Images
    md = md.replace(/<img\s+src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>/g, '![$2]($1)');
    md = md.replace(/<img\s+src="([^"]+)"[^>]*>/g, '![]($1)');
    
    // Code
    md = md.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, '```\n$1\n```');
    md = md.replace(/<code>(.+?)<\/code>/g, '`$1`');
    
    // Blockquotes
    md = md.replace(/<blockquote>(.+?)<\/blockquote>/g, '> $1');
    
    // Lists
    md = md.replace(/<li>(.+?)<\/li>/g, '- $1');
    md = md.replace(/<\/ul>/g, '');
    md = md.replace(/<\/ol>/g, '');
    
    // Remove remaining HTML tags
    md = md.replace(/<[^>]+>/g, '');
    
    return md.trim();
  },
  
  // Export as HTML file
  exportAsHtml: (html: string, title: string = 'Document'): Blob => {
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
    h1, h2, h3 { border-bottom: 1px solid #eee; padding-bottom: 0.3em; }
    pre { background: #f4f4f4; padding: 12px; border-radius: 4px; overflow-x: auto; }
    code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
    blockquote { border-left: 3px solid #ccc; padding-left: 1em; color: #666; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #ddd; padding: 8px; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
${html}
</body>
</html>`;
    return new Blob([fullHtml], { type: 'text/html' });
  },
  
  // Export as PDF (using browser print)
  exportAsPdf: (html: string, title: string = 'Document'): void => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${title}</title>
          <style>
            @media print {
              body { font-family: Arial, sans-serif; font-size: 12pt; line-height: 1.6; }
              h1 { page-break-before: always; }
              h1:first-child { page-break-before: avoid; }
            }
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
            h1, h2, h3 { border-bottom: 1px solid #eee; padding-bottom: 0.3em; }
            pre { background: #f4f4f4; padding: 12px; border-radius: 4px; overflow-x: auto; }
            code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
            blockquote { border-left: 3px solid #ccc; padding-left: 1em; color: #666; }
            table { border-collapse: collapse; width: 100%; }
            td, th { border: 1px solid #ddd; padding: 8px; }
            th { background: #f5f5f5; }
          </style>
        </head>
        <body>
          ${html}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  },
  
  // Export as Word document (simple HTML-based .doc)
  exportAsWord: (html: string, title: string = 'Document'): Blob => {
    const wordHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
<head>
  <meta charset='utf-8'>
  <title>${title}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; }
    h1 { font-size: 24pt; margin-bottom: 12pt; }
    h2 { font-size: 18pt; margin-bottom: 10pt; }
    h3 { font-size: 14pt; margin-bottom: 8pt; }
    p { margin-bottom: 10pt; }
  </style>
</head>
<body>
${html}
</body>
</html>`;
    return new Blob([wordHtml], { 
      type: 'application/msword' 
    });
  }
};

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (format: string) => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onExport }) => {
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  
  if (!isOpen) return null;
  
  const handleExport = () => {
    onExport(selectedFormat);
    onClose();
  };
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">Export Document</h3>
        <div className="modal-options">
          <label className="modal-option">
            <input
              type="radio"
              name="exportFormat"
              value="pdf"
              checked={selectedFormat === 'pdf'}
              onChange={(e) => setSelectedFormat(e.target.value)}
            />
            <span>📄 PDF (Print to PDF)</span>
          </label>
          <label className="modal-option">
            <input
              type="radio"
              name="exportFormat"
              value="markdown"
              checked={selectedFormat === 'markdown'}
              onChange={(e) => setSelectedFormat(e.target.value)}
            />
            <span>📝 Markdown (.md)</span>
          </label>
          <label className="modal-option">
            <input
              type="radio"
              name="exportFormat"
              value="word"
              checked={selectedFormat === 'word'}
              onChange={(e) => setSelectedFormat(e.target.value)}
            />
            <span>📘 Word Document (.doc)</span>
          </label>
          <label className="modal-option">
            <input
              type="radio"
              name="exportFormat"
              value="html"
              checked={selectedFormat === 'html'}
              onChange={(e) => setSelectedFormat(e.target.value)}
            />
            <span>🌐 HTML (.html)</span>
          </label>
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleExport}>Export</button>
        </div>
      </div>
    </div>
  );
};

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (content: string, format: string) => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [content, setContent] = useState('');
  const [format, setFormat] = useState('wikidot');
  
  if (!isOpen) return null;
  
  const handleImport = () => {
    onImport(content, format);
    setContent('');
    onClose();
  };
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">Import Document</h3>
        <select 
          className="tool-select" 
          style={{ width: '100%', marginBottom: '12px' }}
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="wikidot">Wikidot Syntax</option>
          <option value="html">HTML</option>
          <option value="markdown">Markdown</option>
        </select>
        <textarea
          className="import-textarea"
          placeholder={`Paste your ${format} content here...`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleImport}>Import</button>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [editorContent, setEditorContent] = useState('<h1>Welcome to Wikidot Editor</h1><p>Start editing your document with <strong>Wikidot syntax</strong> support!</p><p>Features:</p><ul><li>WYSIWYG editing</li><li>Wikidot syntax preview</li><li>Export to PDF, MD, Word, HTML</li></ul>');
  const [showWikidotPreview, setShowWikidotPreview] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  
  const editorRef = useRef<HTMLDivElement>(null);
  
  // Update word and character count
  useEffect(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0);
      setCharCount(text.length);
    }
  }, [editorContent]);
  
  // Handle content changes
  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      setEditorContent(editorRef.current.innerHTML);
    }
  }, []);
  
  // Execute command for toolbar buttons
  const execCommand = useCallback((command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    handleContentChange();
    editorRef.current?.focus();
  }, [handleContentChange]);
  
  // Export handler
  const handleExport = useCallback((format: string) => {
    const html = editorRef.current?.innerHTML || '';
    const timestamp = new Date().toISOString().slice(0, 10);
    
    switch (format) {
      case 'pdf':
        ExportHandler.exportAsPdf(html, `Document-${timestamp}`);
        break;
      case 'markdown':
        const md = ExportHandler.exportAsMarkdown(html);
        const mdBlob = new Blob([md], { type: 'text/markdown' });
        downloadBlob(mdBlob, `document-${timestamp}.md`);
        break;
      case 'word':
        const wordBlob = ExportHandler.exportAsWord(html, `Document-${timestamp}`);
        downloadBlob(wordBlob, `document-${timestamp}.doc`);
        break;
      case 'html':
        const htmlBlob = ExportHandler.exportAsHtml(html, `Document-${timestamp}`);
        downloadBlob(htmlBlob, `document-${timestamp}.html`);
        break;
    }
  }, []);
  
  // Download blob helper
  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  // Import handler
  const handleImport = useCallback((content: string, format: string) => {
    let html = content;
    
    if (format === 'wikidot') {
      html = WikidotParser.wikidotToHtml(content);
    } else if (format === 'markdown') {
      // Simple markdown to HTML conversion
      html = content
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*)\*/g, '<em>$1</em>')
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/^/g, '<p>')
        .replace(/$/g, '</p>');
    }
    
    setEditorContent(html);
    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.innerHTML = html;
      }
    }, 0);
  }, []);
  
  // Get current Wikidot syntax
  const currentWikidot = WikidotParser.htmlToWikidot(editorContent);
  
  return (
    <div className="editor-container">
      {/* Ribbon Toolbar */}
      <div className="ribbon-toolbar">
        <div className="ribbon-tabs">
          <button 
            className={`ribbon-tab ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            Home
          </button>
          <button 
            className={`ribbon-tab ${activeTab === 'insert' ? 'active' : ''}`}
            onClick={() => setActiveTab('insert')}
          >
            Insert
          </button>
          <button 
            className={`ribbon-tab ${activeTab === 'view' ? 'active' : ''}`}
            onClick={() => setActiveTab('view')}
          >
            View
          </button>
        </div>
        
        {activeTab === 'home' && (
          <div className="ribbon-groups">
            <div className="ribbon-group">
              <div className="toolbar-row">
                <select 
                  className="tool-select" 
                  onChange={(e) => execCommand('formatBlock', e.target.value)}
                  defaultValue=""
                >
                  <option value="" disabled>Font Size</option>
                  <option value="1">Small</option>
                  <option value="3">Normal</option>
                  <option value="5">Large</option>
                  <option value="7">Huge</option>
                </select>
              </div>
              <div className="ribbon-group-label">Formatting</div>
            </div>
            
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button className="tool-btn" onClick={() => execCommand('bold')} title="Bold">
                  <strong>B</strong>
                </button>
                <button className="tool-btn" onClick={() => execCommand('italic')} title="Italic">
                  <em>I</em>
                </button>
                <button className="tool-btn" onClick={() => execCommand('underline')} title="Underline">
                  <u>U</u>
                </button>
              </div>
              <div className="ribbon-group-label">Font</div>
            </div>
            
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button className="tool-btn" onClick={() => execCommand('justifyLeft')} title="Align Left">
                  ⫷
                </button>
                <button className="tool-btn" onClick={() => execCommand('justifyCenter')} title="Center">
                  ≡
                </button>
                <button className="tool-btn" onClick={() => execCommand('justifyRight')} title="Align Right">
                  ⫸
                </button>
              </div>
              <div className="ribbon-group-label">Paragraph</div>
            </div>
            
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button className="tool-btn" onClick={() => execCommand('insertUnorderedList')} title="Bullet List">
                  •≣
                </button>
                <button className="tool-btn" onClick={() => execCommand('insertOrderedList')} title="Numbered List">
                  1≣
                </button>
              </div>
              <div className="ribbon-group-label">Lists</div>
            </div>
          </div>
        )}
        
        {activeTab === 'insert' && (
          <div className="ribbon-groups">
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button 
                  className="tool-btn" 
                  onClick={() => {
                    const url = prompt('Enter URL:');
                    if (url) execCommand('createLink', url);
                  }} 
                  title="Insert Link"
                >
                  🔗
                </button>
                <button 
                  className="tool-btn" 
                  onClick={() => {
                    const url = prompt('Enter image URL:');
                    if (url) execCommand('insertImage', url);
                  }} 
                  title="Insert Image"
                >
                  🖼️
                </button>
              </div>
              <div className="ribbon-group-label">Media</div>
            </div>
            
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button className="tool-btn" onClick={() => execCommand('insertHorizontalRule')} title="Horizontal Line">
                  ―
                </button>
                <button className="tool-btn" onClick={() => execCommand('formatBlock', 'blockquote')} title="Quote">
                  ❝
                </button>
              </div>
              <div className="ribbon-group-label">Elements</div>
            </div>
          </div>
        )}
        
        {activeTab === 'view' && (
          <div className="ribbon-groups">
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button 
                  className={`tool-btn ${showWikidotPreview ? 'active' : ''}`}
                  onClick={() => setShowWikidotPreview(!showWikidotPreview)}
                  title="Toggle Wikidot Preview"
                >
                  👁️ Wikidot
                </button>
              </div>
              <div className="ribbon-group-label">Preview</div>
            </div>
            
            <div className="ribbon-group">
              <div className="toolbar-row">
                <button 
                  className="tool-btn" 
                  onClick={() => setShowImportModal(true)}
                  title="Import"
                >
                  📥 Import
                </button>
                <button 
                  className="tool-btn" 
                  onClick={() => setShowExportModal(true)}
                  title="Export"
                >
                  📤 Export
                </button>
              </div>
              <div className="ribbon-group-label">File</div>
            </div>
          </div>
        )}
      </div>
      
      {/* Main Editor Area */}
      <div className="editor-main">
        {/* Sidebar */}
        <div className="editor-sidebar">
          <div className="sidebar-section">
            <div className="sidebar-title">Document Outline</div>
            <div className="outline-item">📄 Welcome</div>
            <div className="outline-item">📄 Features</div>
          </div>
          
          {showWikidotPreview && (
            <div className="sidebar-section">
              <div className="sidebar-title">Wikidot Syntax</div>
              <div className="syntax-preview">{currentWikidot}</div>
            </div>
          )}
        </div>
        
        {/* Editor Content */}
        <div className="editor-content">
          <div className="editor-paper">
            <div
              ref={editorRef}
              className="ProseMirror"
              contentEditable
              suppressContentEditableWarning
              onInput={handleContentChange}
              onBlur={handleContentChange}
              dangerouslySetInnerHTML={{ __html: editorContent }}
              style={{ minHeight: '800px', outline: 'none' }}
            />
          </div>
        </div>
      </div>
      
      {/* Status Bar */}
      <div className="status-bar">
        <span>Words: {wordCount} | Characters: {charCount}</span>
        <span>Wikidot Editor v1.0 | Ready</span>
      </div>
      
      {/* Modals */}
      <ExportModal 
        isOpen={showExportModal} 
        onClose={() => setShowExportModal(false)} 
        onExport={handleExport} 
      />
      <ImportModal 
        isOpen={showImportModal} 
        onClose={() => setShowImportModal(false)} 
        onImport={handleImport} 
      />
    </div>
  );
}

export default App;
