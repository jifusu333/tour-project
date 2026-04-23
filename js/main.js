document.addEventListener('DOMContentLoaded', function() {
    initTourTabs();
    initSearch();
    initInfoTabs();
    initAuth();
    initTicketForm();
});

function initTourTabs() {
    var tabs = document.querySelectorAll('.tour-tabs a');
    var figures = document.querySelectorAll('.tour figure');

    if (tabs.length === 0 || figures.length === 0) return;

    tabs.forEach(function(tab) {
        tab.addEventListener('click', function(e) {
            e.preventDefault();

            tabs.forEach(function(t) {
                t.classList.remove('active');
            });
            this.classList.add('active');

            var category = this.getAttribute('data-category');

            figures.forEach(function(figure) {
                var figCategory = figure.getAttribute('data-category');
                if (category === 'all' || figCategory === category) {
                    figure.style.display = 'inline-block';
                } else {
                    figure.style.display = 'none';
                }
            });
        });
    });
}

function initSearch() {
    var searchInput = document.querySelector('.search .input');
    var searchButton = document.querySelector('.search .button');
    var figures = document.querySelectorAll('.tour figure');

    if (!searchInput || !searchButton) return;

    function performSearch() {
        var keyword = searchInput.value.trim().toLowerCase();
        
        if (keyword === '') {
            figures.forEach(function(figure) {
                figure.style.display = 'inline-block';
            });
            alert('请输入搜索关键词');
            return;
        }

        var found = false;
        figures.forEach(function(figure) {
            var title = figure.querySelector('.title').textContent.toLowerCase();
            var type = figure.querySelector('.type').textContent.toLowerCase();
            
            if (title.indexOf(keyword) !== -1 || type.indexOf(keyword) !== -1) {
                figure.style.display = 'inline-block';
                found = true;
            } else {
                figure.style.display = 'none';
            }
        });

        if (!found) {
            alert('未找到相关旅游产品，请尝试其他关键词');
        }
    }

    searchButton.addEventListener('click', performSearch);

    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

function initInfoTabs() {
    var infoLeftTabs = document.querySelectorAll('.infos_left li a');
    var infoRightTabs = document.querySelectorAll('.infos_right li a');

    if (infoLeftTabs.length === 0) return;

    infoLeftTabs.forEach(function(tab, index) {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            infoLeftTabs.forEach(function(t) {
                var parent = t.parentElement;
                parent.style.background = '';
                parent.style.borderTop = '';
                parent.style.position = '';
                parent.style.left = '';
            });
            var parent = this.parentElement;
            parent.style.background = '#fff';
            parent.style.borderTop = '2px solid #458b00';
            parent.style.position = 'relative';
            parent.style.left = '1px';

            filterToursByDiscount(index === 0 ? 'special' : 'hot');
        });
    });

    if (infoRightTabs.length === 0) return;

    infoRightTabs.forEach(function(tab) {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            infoRightTabs.forEach(function(t) {
                t.classList.remove('selected');
            });
            this.classList.add('selected');
        });
    });
}

function filterToursByDiscount(type) {
    var tours = document.querySelectorAll('.list.information .tour');
    if (tours.length === 0) return;

    tours.forEach(function(tour) {
        var disc = tour.querySelector('.disc span');
        if (disc) {
            var discount = parseFloat(disc.textContent);
            if (type === 'special') {
                tour.style.display = 'block';
            } else {
                tour.style.display = 'block';
            }
        }
    });
}

function initAuth() {
    createAuthModal();

    var nav = document.getElementById('nav');
    if (!nav) return;

    var authContainer = document.createElement('div');
    authContainer.className = 'auth-container';
    authContainer.innerHTML = `
        <span class="user-info" id="userInfo" style="display:none;"></span>
        <a href="#" class="auth-link" id="loginLink">登录</a>
        <span class="auth-separator">|</span>
        <a href="#" class="auth-link" id="registerLink">注册</a>
        <a href="#" class="auth-link" id="logoutLink" style="display:none;">退出</a>
    `;
    nav.appendChild(authContainer);

    var loginLink = document.getElementById('loginLink');
    var registerLink = document.getElementById('registerLink');
    var logoutLink = document.getElementById('logoutLink');
    var userInfo = document.getElementById('userInfo');

    var loginModal = document.getElementById('loginModal');
    var registerModal = document.getElementById('registerModal');

    var currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        showLoggedInState(currentUser);
    }

    loginLink.addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.style.display = 'block';
    });

    registerLink.addEventListener('click', function(e) {
        e.preventDefault();
        registerModal.style.display = 'block';
    });

    logoutLink.addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        showLoggedOutState();
    });

    var closeButtons = document.querySelectorAll('.modal .close');
    closeButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            loginModal.style.display = 'none';
            registerModal.style.display = 'none';
        });
    });

    window.addEventListener('click', function(e) {
        if (e.target === loginModal) loginModal.style.display = 'none';
        if (e.target === registerModal) registerModal.style.display = 'none';
    });

    var loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var username = document.getElementById('loginUsername').value.trim();
        var password = document.getElementById('loginPassword').value;

        if (!username || !password) {
            alert('请填写完整信息');
            return;
        }

        var users = JSON.parse(localStorage.getItem('users') || '[]');
        var user = users.find(function(u) {
            return u.username === username && u.password === password;
        });

        if (user) {
            localStorage.setItem('currentUser', username);
            showLoggedInState(username);
            loginModal.style.display = 'none';
            loginForm.reset();
            alert('登录成功！');
        } else {
            alert('用户名或密码错误');
        }
    });

    var registerForm = document.getElementById('registerForm');
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var username = document.getElementById('registerUsername').value.trim();
        var email = document.getElementById('registerEmail').value.trim();
        var password = document.getElementById('registerPassword').value;
        var confirmPassword = document.getElementById('confirmPassword').value;

        if (!username || !email || !password || !confirmPassword) {
            alert('请填写完整信息');
            return;
        }

        if (password !== confirmPassword) {
            alert('两次输入的密码不一致');
            return;
        }

        if (password.length < 6) {
            alert('密码长度至少6位');
            return;
        }

        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('请输入有效的邮箱地址');
            return;
        }

        var users = JSON.parse(localStorage.getItem('users') || '[]');
        var exists = users.some(function(u) {
            return u.username === username;
        });

        if (exists) {
            alert('用户名已存在');
            return;
        }

        users.push({
            username: username,
            email: email,
            password: password
        });
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', username);

        showLoggedInState(username);
        registerModal.style.display = 'none';
        registerForm.reset();
        alert('注册成功！');
    });

    function showLoggedInState(username) {
        userInfo.textContent = '欢迎，' + username;
        userInfo.style.display = 'inline';
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        logoutLink.style.display = 'inline';
    }

    function showLoggedOutState() {
        userInfo.style.display = 'none';
        loginLink.style.display = 'inline';
        registerLink.style.display = 'inline';
        logoutLink.style.display = 'none';
    }
}

function createAuthModal() {
    var modalHTML = `
    <div id="loginModal" class="modal">
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>用户登录</h2>
            <form id="loginForm" class="auth-form">
                <div class="form-group">
                    <label for="loginUsername">用户名</label>
                    <input type="text" id="loginUsername" placeholder="请输入用户名" required>
                </div>
                <div class="form-group">
                    <label for="loginPassword">密码</label>
                    <input type="password" id="loginPassword" placeholder="请输入密码" required>
                </div>
                <button type="submit" class="auth-btn">登录</button>
            </form>
        </div>
    </div>
    <div id="registerModal" class="modal">
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>用户注册</h2>
            <form id="registerForm" class="auth-form">
                <div class="form-group">
                    <label for="registerUsername">用户名</label>
                    <input type="text" id="registerUsername" placeholder="请输入用户名" required>
                </div>
                <div class="form-group">
                    <label for="registerEmail">邮箱</label>
                    <input type="email" id="registerEmail" placeholder="请输入邮箱" required>
                </div>
                <div class="form-group">
                    <label for="registerPassword">密码</label>
                    <input type="password" id="registerPassword" placeholder="请输入密码（至少6位）" required>
                </div>
                <div class="form-group">
                    <label for="confirmPassword">确认密码</label>
                    <input type="password" id="confirmPassword" placeholder="请再次输入密码" required>
                </div>
                <button type="submit" class="auth-btn">注册</button>
            </form>
        </div>
    </div>
    `;
    var modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);
}

function initTicketForm() {
    var typeContainer = document.querySelector('.ticket form .type');
    if (!typeContainer) return;

    var typeHTML = typeContainer.innerHTML;
    typeContainer.innerHTML = `
        <span>航班类型：
            <button type="button" class="trip-type active" data-type="oneway">单程</button>
            <button type="button" class="trip-type" data-type="roundtrip">往返</button>
        </span>
    `;

    var returnCityGroup = document.querySelectorAll('.ticket form .left p')[1];
    var returnDateGroup = document.querySelectorAll('.ticket form .center p')[1];

    var tripTypes = document.querySelectorAll('.trip-type');
    tripTypes.forEach(function(btn) {
        btn.addEventListener('click', function() {
            tripTypes.forEach(function(t) {
                t.classList.remove('active');
            });
            this.classList.add('active');

            var type = this.getAttribute('data-type');
            if (type === 'roundtrip') {
                if (returnCityGroup) returnCityGroup.style.display = 'block';
                if (returnDateGroup) returnDateGroup.style.display = 'block';
            } else {
                if (returnCityGroup) returnCityGroup.style.display = 'none';
                if (returnDateGroup) returnDateGroup.style.display = 'none';
            }
        });
    });

    var fromCityInput = document.querySelector('.ticket form input[name="from_city"]');
    if (fromCityInput) {
        var fromCityP = fromCityInput.parentElement;
        var fromCityHTML = fromCityP.innerHTML;
        fromCityP.innerHTML = fromCityHTML.replace(
            '<input type="text" name="from_city"',
            '<input type="text" name="from_city" id="fromCity"'
        );
        fromCityInput = document.getElementById('fromCity');
        if (fromCityInput) {
            fromCityInput.type = 'text';
            fromCityInput.placeholder = '选择出发城市';
            fromCityInput.readOnly = true;
            fromCityInput.style.cursor = 'pointer';

            var fromCitySelect = document.createElement('select');
            fromCitySelect.id = 'fromCitySelect';
            fromCitySelect.innerHTML = `
                <option value="">选择出发城市</option>
                <option value="北京">北京</option>
                <option value="上海">上海</option>
                <option value="广州">广州</option>
                <option value="深圳">深圳</option>
                <option value="成都">成都</option>
                <option value="杭州">杭州</option>
                <option value="南京">南京</option>
                <option value="重庆">重庆</option>
            `;
            fromCitySelect.style.display = 'none';
            fromCityP.appendChild(fromCitySelect);

            fromCityInput.addEventListener('click', function() {
                fromCitySelect.style.display = 'block';
                fromCityInput.style.display = 'none';
                fromCitySelect.focus();
            });

            fromCitySelect.addEventListener('change', function() {
                fromCityInput.value = this.value;
                fromCitySelect.style.display = 'none';
                fromCityInput.style.display = 'inline-block';
            });
        }
    }

    var dateInputs = document.querySelectorAll('.ticket form .center input');
    dateInputs.forEach(function(input, index) {
        input.type = 'date';
        if (index === 0) {
            input.placeholder = '选择出发日期';
        } else {
            input.placeholder = '选择返回日期';
        }
    });

    var submitBtn = document.querySelector('.ticket form .submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', function(e) {
            e.preventDefault();

            var fromCity = document.querySelector('.ticket form input[name="from_city"]');
            var toCity = document.querySelectorAll('.ticket form .left input')[1];
            var fromDate = document.querySelectorAll('.ticket form .center input')[0];
            var toDate = document.querySelectorAll('.ticket form .center input')[1];

            var activeType = document.querySelector('.trip-type.active');
            var isRoundTrip = activeType && activeType.getAttribute('data-type') === 'roundtrip';

            if (!fromCity || !fromCity.value.trim()) {
                alert('请选择出发城市');
                return;
            }

            if (!toCity || !toCity.value.trim()) {
                alert('请输入目的城市');
                return;
            }

            if (!fromDate || !fromDate.value) {
                alert('请选择出发日期');
                return;
            }

            if (isRoundTrip && (!toDate || !toDate.value)) {
                alert('请选择返回日期');
                return;
            }

            if (isRoundTrip && toDate && fromDate.value > toDate.value) {
                alert('返回日期不能早于出发日期');
                return;
            }

            alert('预订成功！\n\n' +
                '航线：' + fromCity.value + ' → ' + toCity.value + '\n' +
                '类型：' + (isRoundTrip ? '往返' : '单程') + '\n' +
                '出发日期：' + fromDate.value +
                (isRoundTrip ? '\n返回日期：' + toDate.value : ''));
        });
    }

    var reserveLinks = document.querySelectorAll('.list_news table .reserve');
    reserveLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var row = this.closest('tr');
            var cells = row.querySelectorAll('td');
            if (cells.length >= 3) {
                alert('预订成功！\n\n' +
                    '航线：' + cells[0].textContent + '\n' +
                    '日期：' + cells[1].textContent + '\n' +
                    '价格：' + cells[2].textContent);
            }
        });
    });
}
