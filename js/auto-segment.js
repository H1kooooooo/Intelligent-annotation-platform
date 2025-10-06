// js/auto-segment.js - 完整修改版（使用jieba分词）
document.addEventListener('DOMContentLoaded', function() {
    // 检查登录状态
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    
    // 显示用户名
    const username = localStorage.getItem('username') || '用户';
    document.getElementById('username-display').textContent = username;
    
    // 退出登录
    document.getElementById('logout-btn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        window.location.href = 'index.html';
    });
    
    // DOM元素
    const textInput = document.getElementById('text-input');
    const segmentBtn = document.getElementById('segment-btn');
    const clearBtn = document.getElementById('clear-btn');
    const segmentedText = document.getElementById('segmented-text');
    const exportBtn = document.getElementById('export-btn');
    const toManualBtn = document.getElementById('to-manual');
    
    // 分词结果存储
    let segmentationResult = [];
    
    // ======================== 核心修改：使用jieba分词API ========================
    /**
     * 调用真实的分词API（使用jieba分词）
     * @param {string} text 要分词的文本
     * @returns {Promise<Array<{word: string, tag: string}>>} 分词结果
     */
    async function callSegmentAPI(text) {
        try {
            // 调用本地Python后端（使用jieba分词）
            const response = await fetch('http://localhost:5000/api/segment', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ text: text })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP错误! 状态码: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success && data.segments) {
                // 转换格式：[[word, tag], [word, tag]] -> [{word, tag}, {word, tag}]
                return data.segments.map(segment => ({
                    word: segment[0],
                    tag: segment[1]
                }));
            } else {
                throw new Error(data.error || '分词API返回数据格式错误');
            }
            
        } catch (error) {
            console.error('分词API调用失败:', error);
            
            // 提供更友好的错误提示
            if (error.message.includes('Failed to fetch')) {
                alert('无法连接到分词服务！请确保已启动后端服务：\n1. 进入server文件夹\n2. 运行: python app.py\n3. 确保端口5000未被占用');
            } else {
                alert(`分词服务错误: ${error.message}`);
            }
            
            // 返回空结果
            return [];
        }
    }
    
    /**
     * 备选分词方案（当API不可用时使用）
     */
    function fallbackSegment(text) {
        console.warn('使用备选分词方案');
        
        // 简单的中文分词逻辑（按字符分割）
        const segments = [];
        let currentWord = '';
        
        for (let char of text) {
            if (/[\u4e00-\u9fa5]/.test(char)) {
                // 中文字符，继续当前词
                currentWord += char;
            } else {
                // 非中文字符，结束当前词
                if (currentWord) {
                    segments.push({ 
                        word: currentWord, 
                        tag: guessPosTag(currentWord) 
                    });
                    currentWord = '';
                }
                // 处理非中文符号
                if (char.trim()) {
                    segments.push({ word: char, tag: 'w' }); // w表示标点
                }
            }
        }
        
        // 处理最后一个词
        if (currentWord) {
            segments.push({ 
                word: currentWord, 
                tag: guessPosTag(currentWord) 
            });
        }
        
        return segments;
    }
    
    /**
     * 简单的词性猜测
     */
    function guessPosTag(word) {
        // jieba常用词性标签
        const tagMap = {
            '的': 'uj', '了': 'ul', '在': 'p', '是': 'v', '有': 'v',
            '和': 'c', '与': 'c', '或': 'c', '但': 'c',
            '很': 'd', '非常': 'd', '已经': 'd',
            '我': 'r', '你': 'r', '他': 'r', '她': 'r', '它': 'r',
            '这': 'r', '那': 'r', '哪': 'r',
            '不': 'd', '没': 'd', '都': 'd'
        };
        
        // 常见名词后缀
        const nounSuffixes = ['们', '性', '度', '子', '儿', '头', '法', '学', '家', '员'];
        // 常见动词后缀  
        const verbSuffixes = ['化', '于', '以', '得'];
        
        if (tagMap[word]) return tagMap[word];
        if (nounSuffixes.some(suffix => word.endsWith(suffix))) return 'n';
        if (verbSuffixes.some(suffix => word.endsWith(suffix))) return 'v';
        if (word.length === 1) return 'n'; // 单字多为名词
        
        return 'n'; // 默认名词
    }
    // ======================== 修改结束 ========================
    
    // 分词按钮事件（改为异步）
    segmentBtn.addEventListener('click', async function() {
        const text = textInput.value.trim();
        if (!text) {
            alert('请输入文本内容');
            return;
        }
        
        // 禁用按钮防止重复点击
        segmentBtn.disabled = true;
        segmentBtn.textContent = '分词中...';
        
        try {
            // 清空之前的分词结果
            segmentedText.innerHTML = '<div class="loading">分词处理中，请稍候...</div>';
            segmentationResult = [];
            
            // 调用真实分词API
            let result = await callSegmentAPI(text);
            
            // 如果API调用失败，使用备选方案
            if (result.length === 0) {
                result = fallbackSegment(text);
                segmentedText.innerHTML = '<div class="warning">使用备选分词方案（后端服务未启动）</div>';
            }
            
            segmentationResult = result;
            
            // 显示分词结果
            segmentedText.innerHTML = '';
            result.forEach((item, index) => {
                const wordSpan = document.createElement('span');
                wordSpan.className = 'word';
                wordSpan.dataset.index = index;
                wordSpan.dataset.word = item.word;
                wordSpan.dataset.tag = item.tag;
                wordSpan.innerHTML = `${item.word}<small>(${item.tag})</small>`;
                
                // 添加点击事件（为手动标注做准备）
                wordSpan.addEventListener('click', function() {
                    highlightWord(this);
                });
                
                segmentedText.appendChild(wordSpan);
            });
            
            // 显示统计信息
            const wordCount = result.length;
            const uniqueTags = [...new Set(result.map(item => item.tag))];
            const stats = document.createElement('div');
            stats.className = 'stats';
            stats.innerHTML = `分词完成！共 ${wordCount} 个词语，包含 ${uniqueTags.length} 种词性`;
            segmentedText.appendChild(stats);
            
        } catch (error) {
            console.error('分词过程出错:', error);
            segmentedText.innerHTML = '<div class="error">分词失败：' + error.message + '</div>';
        } finally {
            // 恢复按钮状态
            segmentBtn.disabled = false;
            segmentBtn.textContent = '开始分词';
        }
    });
    
    // 高亮选中的词
    function highlightWord(wordElement) {
        // 移除之前的高亮
        document.querySelectorAll('.word.highlighted').forEach(el => {
            el.classList.remove('highlighted');
        });
        
        // 添加新高亮
        wordElement.classList.add('highlighted');
        
        // 显示词性信息
        const word = wordElement.dataset.word;
        const tag = wordElement.dataset.tag;
        console.log(`选中词语: ${word} (${tag})`);
    }
    
    // 清空按钮事件
    clearBtn.addEventListener('click', function() {
        textInput.value = '';
        segmentedText.innerHTML = '';
        segmentationResult = [];
    });
    
    // 导出按钮事件
    exportBtn.addEventListener('click', function() {
        if (segmentationResult.length === 0) {
            alert('没有分词结果可导出');
            return;
        }
        
        // 生成JSON格式的分词结果
        const result = {
            text: textInput.value,
            segments: segmentationResult,
            timestamp: new Date().toISOString(),
            engine: 'jieba'
        };
        
        // 创建下载链接
        const dataStr = JSON.stringify(result, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `分词结果_${new Date().toISOString().slice(0, 10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        document.body.appendChild(linkElement);
        linkElement.click();
        document.body.removeChild(linkElement);
    });
    
    // 跳转到手动标注
    toManualBtn.addEventListener('click', function() {
        if (segmentationResult.length === 0) {
            alert('请先进行分词');
            return;
        }
        
        // 将分词结果保存到localStorage
        localStorage.setItem('segmentationResult', JSON.stringify(segmentationResult));
        localStorage.setItem('originalText', textInput.value);
        
        window.location.href = 'manual-tagging.html';
    });
    
    // 添加一些样式（如果CSS中没有的话）
    const style = document.createElement('style');
    style.textContent = `
        .loading, .warning, .error {
            padding: 20px;
            text-align: center;
            border-radius: 5px;
            margin: 10px 0;
        }
        .loading {
            background-color: #e3f2fd;
            color: #1976d2;
        }
        .warning {
            background-color: #fff3e0;
            color: #f57c00;
        }
        .error {
            background-color: #ffebee;
            color: #d32f2f;
        }
        .stats {
            margin-top: 15px;
            padding: 10px;
            background-color: #f5f5f5;
            border-radius: 5px;
            font-size: 14px;
            text-align: center;
        }
        .word.highlighted {
            background-color: #ffeb3b !important;
            box-shadow: 0 0 5px rgba(255, 235, 59, 0.5);
        }
    `;
    document.head.appendChild(style);
    
    // 页面加载时检查后端服务状态
    async function checkBackendStatus() {
        try {
            const response = await fetch('http://localhost:5000/api/health', {
                method: 'GET',
                timeout: 3000
            });
            if (response.ok) {
                console.log('✅ 后端服务正常运行');
            }
        } catch (error) {
            console.warn('⚠️ 后端服务未启动，将使用备选分词方案');
        }
    }
    
    // 延迟检查后端状态
    setTimeout(checkBackendStatus, 1000);
});