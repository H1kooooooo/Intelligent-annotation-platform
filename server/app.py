# server/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import jieba
import jieba.posseg as pseg
import os

app = Flask(__name__)
CORS(app)

# 初始化jieba分词器
print("✅ Jieba分词器加载成功")

# 添加自定义词典（可选，提高分词准确性）
# jieba.load_userdict('userdict.txt')

@app.route('/api/segment', methods=['POST', 'GET'])
def segment_text():
    try:
        # 支持GET和POST请求
        if request.method == 'POST':
            data = request.get_json()
            text = data.get('text', '') if data else ''
        else:
            text = request.args.get('text', '')
        
        if not text:
            return jsonify({"error": "请输入文本内容", "segments": []})
        
        print(f"收到分词请求: {text[:50]}...")
        
        # 使用jieba进行分词和词性标注
        words = pseg.cut(text)
        
        # 转换为前端需要的格式
        segments = [[word, flag] for word, flag in words]
        
        return jsonify({
            "success": True,
            "segments": segments,
            "original_text": text,
            "engine": "jieba"
        })
        
    except Exception as e:
        print(f"分词错误: {e}")
        return jsonify({
            "error": str(e),
            "segments": []
        })

@app.route('/api/health')
def health_check():
    """健康检查接口"""
    return jsonify({
        "status": "healthy", 
        "service": "Jieba Segmenter",
        "version": "1.0"
    })

if __name__ == '__main__':
    print("🚀 启动Jieba分词服务...")
    print("📡 服务地址: http://localhost:5000")
    print("🔗 健康检查: http://localhost:5000/api/health")
    app.run(host='0.0.0.0', port=5000, debug=True)