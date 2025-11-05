document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const resultSection = document.getElementById('resultSection');
    const errorSection = document.getElementById('errorSection');
    const formattedXml = document.getElementById('formattedXml');
    const errorText = document.getElementById('errorText');
    const indentSize = document.getElementById('indentSize');
    const collapseAttributes = document.getElementById('collapseAttributes');
    const copyButton = document.getElementById('copyButton');
    const downloadButton = document.getElementById('downloadButton');
    
    let currentXmlContent = '';

    // 文件上传区域点击事件
    uploadArea.addEventListener('click', function(e) {
        // 防止点击label时触发两次click事件
        if (e.target.tagName !== 'LABEL') {
            fileInput.click();
        }
    });

    // 文件选择事件
    fileInput.addEventListener('click', function(e) {
        // 在点击时立即重置值，确保change事件总会触发
        this.value = '';
    });

    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            processFile(file);
        }
    });

    // 拖拽事件
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFile(files[0]);
        }
    });

    // 复制按钮事件
    copyButton.addEventListener('click', function() {
        copyToClipboard(currentXmlContent);
    });

    // 下载按钮事件
    downloadButton.addEventListener('click', function() {
        downloadXml(currentXmlContent);
    });

    // 选项变化事件
    indentSize.addEventListener('change', function() {
        if (currentXmlContent) {
            formatAndDisplayXml(currentXmlContent);
        }
    });

    collapseAttributes.addEventListener('change', function() {
        if (currentXmlContent) {
            formatAndDisplayXml(currentXmlContent);
        }
    });

    // 处理文件
    function processFile(file) {
        // 检查文件类型
        if (!file.name.toLowerCase().endsWith('.xml')) {
            showError('请上传XML文件 (.xml)');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            currentXmlContent = content;
            formatAndDisplayXml(content);
        };
        reader.onerror = function() {
            showError('读取文件时出错');
        };
        reader.readAsText(file);
    }

    // 格式化并显示XML
    function formatAndDisplayXml(xmlContent) {
        try {
            const formatted = formatXml(xmlContent, getIndentString(), collapseAttributes.checked);
            displayResult(formatted);
        } catch (error) {
            showError('XML格式化失败: ' + error.message);
        }
    }

    // 格式化XML
    function formatXml(xml, indent, collapseAttrs) {
        // 创建一个临时的DOMParser来解析XML
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xml, 'text/xml');
        
        // 检查解析错误
        const parseError = xmlDoc.getElementsByTagName('parsererror');
        if (parseError.length > 0) {
            throw new Error('无效的XML格式');
        }

        // 递归格式化XML节点
        function formatNode(node, level) {
            let result = '';
            const currentIndent = indent.repeat(level);
            const childIndent = indent.repeat(level + 1);
            
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent || '';
                return text.trim() ? text : '';
            }
            
            if (node.nodeType === Node.CDATA_SECTION_NODE) {
                const content = node.textContent || '';
                return currentIndent + '<![CDATA[' + content + ']]>\n';
            }
            
            if (node.nodeType === Node.COMMENT_NODE) {
                const content = node.textContent || '';
                return currentIndent + '<!--' + content + '-->\n';
            }
            
            if (node.nodeType === Node.ELEMENT_NODE) {
                const tagName = node.tagName;
                result += currentIndent + '<' + tagName;
                
                // 处理属性
                const attributes = [];
                for (let i = 0; i < node.attributes.length; i++) {
                    const attr = node.attributes[i];
                    attributes.push(attr.name + '="' + escapeXmlAttribute(attr.value) + '"');
                }
                
                if (attributes.length > 0) {
                    if (collapseAttrs) {
                        // 属性换行
                        result += '\n' + childIndent;
                        result += attributes.join('\n' + childIndent);
                        result += '\n' + currentIndent;
                    } else {
                        // 属性在同一行
                        result += ' ' + attributes.join(' ');
                    }
                }
                
                // 处理子节点
                const childNodes = Array.from(node.childNodes).filter(n => 
                    n.nodeType === Node.ELEMENT_NODE || 
                    n.nodeType === Node.TEXT_NODE || 
                    n.nodeType === Node.CDATA_SECTION_NODE ||
                    n.nodeType === Node.COMMENT_NODE
                );
                
                if (childNodes.length === 0) {
                    // 没有子节点，自闭合标签
                    result += ' />\n';
                } else {
                    // 有子节点
                    result += '>';
                    
                    const hasElementChildren = childNodes.some(n => n.nodeType === Node.ELEMENT_NODE);
                    const hasTextOnly = childNodes.length === 1 && childNodes[0].nodeType === Node.TEXT_NODE;
                    
                    if (hasTextOnly) {
                        // 只有文本内容
                        const textContent = childNodes[0].textContent || '';
                        result += textContent;
                        result += '</' + tagName + '>\n';
                    } else {
                        result += '\n';
                        
                        // 递归处理子节点
                        childNodes.forEach(child => {
                            result += formatNode(child, level + 1);
                        });
                        
                        result += currentIndent + '</' + tagName + '>\n';
                    }
                }
            }
            
            return result;
        }
        
        // 从文档根节点开始格式化
        const result = formatNode(xmlDoc.documentElement || xmlDoc.firstChild, 0);
        return result.trim();
    }

    // 转义XML属性值中的特殊字符
    function escapeXmlAttribute(value) {
        if (value === undefined || value === null) {
            return '';
        }
        return value.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // 获取缩进字符串
    function getIndentString() {
        const size = indentSize.value;
        return size === 'tab' ? '\t' : ' '.repeat(parseInt(size));
    }

    // 显示结果
    function displayResult(formattedXmlText) {
        formattedXml.textContent = formattedXmlText;
        resultSection.style.display = 'block';
        errorSection.style.display = 'none';
        
        // 应用语法高亮
        if (typeof Prism !== 'undefined') {
            Prism.highlightElement(formattedXml);
        }
    }

    // 显示错误
    function showError(message) {
        errorText.textContent = message;
        resultSection.style.display = 'none';
        errorSection.style.display = 'block';
    }

    // 复制到剪贴板
    function copyToClipboard(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            document.execCommand('copy');
            showNotification('已复制到剪贴板');
        } catch (err) {
            console.error('复制失败:', err);
            showNotification('复制失败，请手动复制');
        }
        
        document.body.removeChild(textarea);
    }

    // 下载XML文件
    function downloadXml(content) {
        const blob = new Blob([content], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'formatted.xml';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('文件已下载');
    }

    // 显示通知
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: var(--success-color);
            color: white;
            padding: 10px 20px;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow);
            z-index: 1000;
            opacity: 0;
            transform: translateY(-20px);
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 10);
        
        // 3秒后隐藏
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-20px)';
            
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
});