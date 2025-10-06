// 简单的认证系统（无数据库）
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');
    const loginCard = document.querySelector('.login-card');
    const registerCard = document.querySelector('.register-card');
    
    // 默认账户（模拟数据库）
    const defaultUser = {
        username: 'admin',
        password: 'password123'
    };
    
    // 显示注册表单
    showRegisterLink.addEventListener('click', function(e) {
        e.preventDefault();
        loginCard.classList.add('hidden');
        registerCard.classList.remove('hidden');
    });
    
    // 显示登录表单
    showLoginLink.addEventListener('click', function(e) {
        e.preventDefault();
        registerCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
    });
    
    // 登录处理
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // 简单验证
        if (username === defaultUser.username && password === defaultUser.password) {
            // 保存登录状态
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', username);
            
            // 跳转到主页面
            window.location.href = 'home.html';
        } else {
            alert('用户名或密码错误！请使用默认账户：admin/password123');
        }
    });
    
    // 注册处理（简化版，不实际保存）
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('new-username').value;
        const password = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        if (password !== confirmPassword) {
            alert('两次输入的密码不一致！');
            return;
        }
        
        if (password.length < 6) {
            alert('密码长度至少6位！');
            return;
        }
        
        // 模拟注册成功
        alert('注册成功！您现在可以登录。\n用户名: ' + username + '\n密码: ' + password);
        
        // 切换到登录表单
        registerCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
        
        // 清空表单
        registerForm.reset();
    });
    
    // 检查是否已登录
    if (localStorage.getItem('isLoggedIn') === 'true' && window.location.pathname.endsWith('index.html')) {
        window.location.href = 'home.html';
    }
});