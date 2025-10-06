// 手动标注页面逻辑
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
    const tagsContainer = document.getElementById('tags-container');
    const customTagInput = document.getElementById('custom-tag-input');
    const addTagBtn = document.getElementById('add-tag-btn');
    const segmentedText = document.getElementById('segmented-text');
    const saveBtn = document.getElementById('save-btn');
    const exportBtn = document.getElementById('export-btn');
    const backBtn = document.getElementById('back-btn');
    
    // 标注结果存储
    let annotationResult = [];
    let currentTag = null;
    let currentWord = null;
    
    // 从localStorage加载分词结果
    const loadSegmentationResult = function() {
        const result = localStorage.getItem('segmentationResult');
        const originalText = localStorage.getItem('originalText');
        
        if (!result) {
            alert('没有找到分词结果，请先进行自动分词');
            window.location.href = 'auto-segment.html';
            return;
        }
        
        annotationResult = JSON.parse(result);
        displaySegmentedText(annotationResult);
    };
    
    // 显示分词文本
    const displaySegmentedText = function(segments) {
        segmentedText.innerHTML = '';
        
        segments.forEach((segment, index) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'word';
            wordSpan.dataset.index = index;
            wordSpan.innerHTML = `${segment.word}<small>(${segment.tag})</small>`;
            
            wordSpan.addEventListener('click', function() {
                // 移除之前选中的词
                document.querySelectorAll('.word.selected').forEach(el => {
                    el.classList.remove('selected');
                });
                
                // 选中当前词
                this.classList.add('selected');
                currentWord = this;
                
                // 如果有选中的标签，应用标签
                if (currentTag) {
                    applyTagToWord(currentWord, currentTag);
                }
            });
            
            segmentedText.appendChild(wordSpan);
        });
    };
    
    // 应用标签到词
    const applyTagToWord = function(wordElement, tag) {
        const index = wordElement.dataset.index;
        
        // 更新数据
        annotationResult[index].tag = tag;
        
        // 更新显示
        wordElement.innerHTML = `${annotationResult[index].word}<small>(${tag})</small>`;
    };
    
    // 标签选择事件
    tagsContainer.addEventListener('click', function(e) {
        if (e.target.classList.contains('tag')) {
            // 移除之前选中的标签
            document.querySelectorAll('.tag.selected').forEach(el => {
                el.classList.remove('selected');
            });
            
            // 选中当前标签
            e.target.classList.add('selected');
            currentTag = e.target.dataset.tag;
            
            // 如果有选中的词，应用标签
            if (currentWord) {
                applyTagToWord(currentWord, currentTag);
            }
        }
    });
    
    // 添加自定义标签
    addTagBtn.addEventListener('click', function() {
        const customTag = customTagInput.value.trim();
        if (!customTag) {
            alert('请输入标签');
            return;
        }
        
        // 创建新标签
        const newTag = document.createElement('div');
        newTag.className = 'tag';
        newTag.textContent = customTag;
        newTag.dataset.tag = customTag;
        
        newTag.addEventListener('click', function() {
            document.querySelectorAll('.tag.selected').forEach(el => {
                el.classList.remove('selected');
            });
            this.classList.add('selected');
            currentTag = this.dataset.tag;
            
            if (currentWord) {
                applyTagToWord(currentWord, currentTag);
            }
        });
        
        tagsContainer.appendChild(newTag);
        customTagInput.value = '';
    });
    
    // 保存标注
    saveBtn.addEventListener('click', function() {
        localStorage.setItem('segmentationResult', JSON.stringify(annotationResult));
        alert('标注已保存！');
    });
    
    // 导出结果
    exportBtn.addEventListener('click', function() {
        const originalText = localStorage.getItem('originalText') || '';
        
        const result = {
            originalText: originalText,
            annotations: annotationResult
        };
        
        // 创建下载链接
        const dataStr = JSON.stringify(result, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = '标注结果.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    });
    
    // 返回自动分词
    backBtn.addEventListener('click', function() {
        window.location.href = 'auto-segment.html';
    });
    
    // 初始化页面
    loadSegmentationResult();
});