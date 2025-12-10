document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('registrationForm');
    const resultDiv = document.getElementById('result');
    const paintingsList = document.getElementById('paintingsList');

    // 表单提交事件
    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        // 显示加载状态
        showResult('正在处理...', 'loading');

        // 创建FormData对象
        const formData = new FormData(form);

        try {
            // 发送注册请求
            const response = await fetch('/api/paintings/register', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                showResult(`登记成功！${data.message}`, 'success');
                form.reset(); // 重置表单
                loadPaintings(); // 重新加载作品列表
            } else {
                let message = data.message;
                if (data.duplicate) {
                    message += ` 与作品 "${data.duplicate.title}" 相似度达到 ${data.duplicate.similarity}%`;
                }
                showResult(message, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showResult('网络错误，请稍后重试', 'error');
        }
    });

    // 显示结果消息
    function showResult(message, type) {
        resultDiv.textContent = message;
        resultDiv.className = `result-message ${type}`;
        resultDiv.style.display = 'block';

        // 3秒后自动隐藏成功消息
        if (type === 'success') {
            setTimeout(() => {
                resultDiv.style.display = 'none';
            }, 3000);
        }
    }

    // 加载已登记的作品
    async function loadPaintings() {
        try {
            const response = await fetch('/api/paintings');
            const data = await response.json();

            if (data.success) {
                displayPaintings(data.paintings);
            } else {
                paintingsList.innerHTML = '<p class="error">加载作品列表失败</p>';
            }
        } catch (error) {
            console.error('Error loading paintings:', error);
            paintingsList.innerHTML = '<p class="error">网络错误，无法加载作品列表</p>';
        }
    }

    // 显示作品列表
    function displayPaintings(paintings) {
        if (paintings.length === 0) {
            paintingsList.innerHTML = '';
            return;
        }

        let html = '';
        paintings.forEach(painting => {
            html += `
                <div class="painting-item">
                    <h3>${painting.title}</h3>
                    <div class="painting-details">
                        <div class="detail-item"><strong>作者:</strong> ${painting.author}</div>
                        <div class="detail-item"><strong>类型:</strong> ${painting.artworkType}</div>
                        <div class="detail-item"><strong>尺寸:</strong> ${painting.width} × ${painting.height}px</div>
                        <div class="detail-item"><strong>登记日期:</strong> ${new Date(painting.registrationDate).toLocaleDateString('zh-CN')}</div>
                    </div>
                </div>
            `;
        });

        paintingsList.innerHTML = html;
    }

    // 初始加载作品列表
    loadPaintings();
});