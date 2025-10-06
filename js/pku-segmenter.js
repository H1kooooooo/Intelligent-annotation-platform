// js/pku-segmenter.js - 修改为调用真实API
const PKUSegmenter = {
    /**
     * 调用真实的分词API（替换原来的模拟版本）
     * @param {string} text 要分词的文本
     * @returns {Promise<Array<{word: string, tag: string}>>} 分词结果
     */
    segment: async function(text) {
        try {
            const response = await fetch('http://localhost:5000/api/segment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: text })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success && data.segments) {
                return data.segments.map(segment => ({
                    word: segment[0],
                    tag: segment[1]
                }));
            } else {
                throw new Error(data.error || '分词失败');
            }
        } catch (error) {
            console.error('调用分词API失败:', error);
            // 备选方案：返回简单的分词结果
            return this.fallbackSegment(text);
        }
    },
    
    /**
     * 备选分词方案（当API不可用时使用）
     */
    fallbackSegment: function(text) {
        console.warn('使用备选分词方案');
        // 简单的按字符分割
        const words = text.split(/([\u4e00-\u9fa5]|[^\u4e00-\u9fa5]+)/).filter(word => word.trim());
        
        // 简单的词性标注映射
        const commonTags = {
            '的': 'uj', '了': 'ul', '在': 'p', '是': 'v', '有': 'v',
            '和': 'c', '与': 'c', '或': 'c', '但': 'c',
            '很': 'd', '非常': 'd', '已经': 'd',
            '我': 'r', '你': 'r', '他': 'r', '她': 'r'
        };
        
        return words.map(word => ({
            word: word,
            tag: commonTags[word] || this.guessPosTag(word)
        }));
    },
    
    /**
     * 简单的词性猜测
     */
    guessPosTag: function(word) {
        if (/[\u4e00-\u9fa5]/.test(word)) {
            // 中文字符
            if (word.length === 1) return 'n'; // 单字多为名词
            if (word.endsWith('们')) return 'r'; // 代词
            if (word.endsWith('性') || word.endsWith('度')) return 'n'; // 名词
            return 'n'; // 默认名词
        } else {
            // 非中文字符
            if (/[0-9]/.test(word)) return 'm'; // 数字
            if (/[a-zA-Z]/.test(word)) return 'nx'; // 英文词
            return 'w'; // 标点符号
        }
    }
};