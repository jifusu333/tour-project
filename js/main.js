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
    var tripTypes = document.querySelectorAll('.trip-type');
    var returnCityGroup = document.querySelector('.return-city-group');
    var returnDateGroup = document.querySelector('.return-date-group');

    if (tripTypes.length > 0) {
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
                calculatePrice();
            });
        });
    }

    var passengerList = document.getElementById('passengerList');
    var adultCount = document.getElementById('adult_count');
    var childCount = document.getElementById('child_count');
    var cabinClass = document.getElementById('cabin_class');

    function generatePassengerInputs() {
        if (!passengerList) return;
        
        var adults = parseInt(adultCount ? adultCount.value : 1);
        var children = parseInt(childCount ? childCount.value : 0);
        
        passengerList.innerHTML = '';
        
        for (var i = 0; i < adults; i++) {
            addPassengerRow('成人', i + 1);
        }
        
        for (var i = 0; i < children; i++) {
            addPassengerRow('儿童', i + 1);
        }
    }

    function addPassengerRow(type, num) {
        var row = document.createElement('div');
        row.className = 'passenger-info';
        row.innerHTML = `
            <h4>${type}${num} - 乘客信息</h4>
            <div class="passenger-row">
                <input type="text" class="passenger-name" placeholder="姓名（与证件一致）">
                <select class="id-type">
                    <option value="id">身份证</option>
                    <option value="passport">护照</option>
                    <option value="other">其他</option>
                </select>
                <input type="text" class="passenger-id" placeholder="证件号码">
            </div>
        `;
        passengerList.appendChild(row);
    }

    generatePassengerInputs();

    if (adultCount) {
        adultCount.addEventListener('change', function() {
            generatePassengerInputs();
            calculatePrice();
        });
    }

    if (childCount) {
        childCount.addEventListener('change', function() {
            generatePassengerInputs();
            calculatePrice();
        });
    }

    if (cabinClass) {
        cabinClass.addEventListener('change', calculatePrice);
    }

    var fromCitySelect = document.getElementById('from_city');
    var toCitySelect = document.getElementById('to_city');

    if (fromCitySelect) {
        fromCitySelect.addEventListener('change', function() {
            if (toCitySelect && toCitySelect.value === this.value) {
                alert('目的城市不能与出发城市相同');
                toCitySelect.value = '';
            }
            calculatePrice();
        });
    }

    if (toCitySelect) {
        toCitySelect.addEventListener('change', function() {
            if (fromCitySelect && fromCitySelect.value === this.value) {
                alert('出发城市不能与目的城市相同');
                this.value = '';
            }
            calculatePrice();
        });
    }

    var hotCities = document.querySelectorAll('.hot-city');
    hotCities.forEach(function(city) {
        city.addEventListener('click', function(e) {
            e.preventDefault();
            var cityName = this.getAttribute('data-city');
            if (fromCitySelect && !fromCitySelect.value) {
                fromCitySelect.value = cityName;
            } else if (toCitySelect) {
                toCitySelect.value = cityName;
            }
            calculatePrice();
        });
    });

    function calculatePrice() {
        var totalPriceEl = document.getElementById('totalPrice');
        if (!totalPriceEl) return;

        var fromCity = fromCitySelect ? fromCitySelect.value : '';
        var toCity = toCitySelect ? toCitySelect.value : '';
        
        if (!fromCity || !toCity) {
            totalPriceEl.textContent = '0';
            return;
        }

        var basePrice = getBasePrice(fromCity, toCity);
        var adults = parseInt(adultCount ? adultCount.value : 1);
        var children = parseInt(childCount ? childCount.value : 0);
        
        var selectedOption = cabinClass ? cabinClass.options[cabinClass.selectedIndex] : null;
        var multiplier = selectedOption ? parseFloat(selectedOption.getAttribute('data-multiplier')) : 1;

        var activeType = document.querySelector('.trip-type.active');
        var isRoundTrip = activeType && activeType.getAttribute('data-type') === 'roundtrip';
        var tripMultiplier = isRoundTrip ? 2 : 1;

        var total = Math.round(basePrice * (adults + children * 0.5) * multiplier * tripMultiplier);
        totalPriceEl.textContent = total;
    }

    function getBasePrice(from, to) {
        var flightRows = document.querySelectorAll('.flight-row');
        for (var i = 0; i < flightRows.length; i++) {
            var row = flightRows[i];
            var rowFrom = row.getAttribute('data-from');
            var rowTo = row.getAttribute('data-to');
            if (rowFrom === from && rowTo === to) {
                return parseInt(row.getAttribute('data-price'));
            }
        }
        var priceMap = {
            '北京-上海': 500,
            '北京-广州': 600,
            '北京-深圳': 550,
            '北京-成都': 700,
            '北京-杭州': 450,
            '北京-重庆': 550,
            '北京-南京': 400,
            '北京-厦门': 600,
            '北京-西安': 400,
            '上海-广州': 800,
            '上海-深圳': 700,
            '上海-成都': 900,
            '上海-杭州': 200,
            '上海-重庆': 850,
            '上海-南京': 150,
            '上海-厦门': 500,
            '上海-西安': 600,
            '广州-成都': 700,
            '广州-深圳': 100,
            '广州-杭州': 600,
            '广州-重庆': 650,
            '广州-南京': 700,
            '广州-厦门': 400,
            '广州-西安': 800,
            '深圳-成都': 650,
            '深圳-杭州': 550,
            '深圳-重庆': 600,
            '深圳-南京': 650,
            '深圳-厦门': 350,
            '深圳-西安': 750,
            '成都-杭州': 800,
            '成都-重庆': 300,
            '成都-南京': 750,
            '成都-厦门': 850,
            '成都-西安': 500,
            '杭州-重庆': 700,
            '杭州-南京': 200,
            '杭州-厦门': 450,
            '杭州-西安': 550,
            '重庆-南京': 600,
            '重庆-厦门': 700,
            '重庆-西安': 400,
            '南京-厦门': 500,
            '南京-西安': 450,
            '厦门-西安': 600
        };
        var key = from + '-' + to;
        var reverseKey = to + '-' + from;
        return priceMap[key] || priceMap[reverseKey] || 500;
    }

    var bookBtn = document.getElementById('bookBtn');
    if (bookBtn) {
        bookBtn.addEventListener('click', function(e) {
            e.preventDefault();

            var fromCity = document.getElementById('from_city');
            var toCity = document.getElementById('to_city');
            var fromDate = document.getElementById('from_date');
            var returnDate = document.getElementById('return_date');

            var activeType = document.querySelector('.trip-type.active');
            var isRoundTrip = activeType && activeType.getAttribute('data-type') === 'roundtrip';

            if (!fromCity || !fromCity.value) {
                alert('请选择出发城市');
                return;
            }

            if (!toCity || !toCity.value) {
                alert('请选择目的城市');
                return;
            }

            if (!fromDate || !fromDate.value) {
                alert('请选择出发日期');
                return;
            }

            if (isRoundTrip && (!returnDate || !returnDate.value)) {
                alert('请选择返回日期');
                return;
            }

            if (isRoundTrip && returnDate && fromDate.value > returnDate.value) {
                alert('返回日期不能早于出发日期');
                return;
            }

            var passengerNames = document.querySelectorAll('.passenger-name');
            var passengerIds = document.querySelectorAll('.passenger-id');
            var allFilled = true;
            passengerNames.forEach(function(input) {
                if (!input.value.trim()) {
                    allFilled = false;
                }
            });
            passengerIds.forEach(function(input) {
                if (!input.value.trim()) {
                    allFilled = false;
                }
            });

            if (!allFilled) {
                alert('请填写所有乘客的姓名和证件号码');
                return;
            }

            var contactName = document.getElementById('contact_name');
            var contactPhone = document.getElementById('contact_phone');
            var contactEmail = document.getElementById('contact_email');

            if (!contactName || !contactName.value.trim()) {
                alert('请填写联系人姓名');
                return;
            }

            if (!contactPhone || !contactPhone.value.trim()) {
                alert('请填写联系电话');
                return;
            }

            var phoneRegex = /^1[3-9]\d{9}$/;
            if (!phoneRegex.test(contactPhone.value.trim())) {
                alert('请输入正确的手机号码');
                return;
            }

            if (contactEmail && contactEmail.value.trim()) {
                var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(contactEmail.value.trim())) {
                    alert('请输入正确的邮箱地址');
                    return;
                }
            }

            var totalPrice = document.getElementById('totalPrice');
            var adults = parseInt(adultCount ? adultCount.value : 1);
            var children = parseInt(childCount ? childCount.value : 0);
            var selectedCabin = cabinClass.options[cabinClass.selectedIndex].text;

            var bookingInfo = {
                fromCity: fromCity.value,
                toCity: toCity.value,
                fromDate: fromDate.value,
                returnDate: isRoundTrip ? returnDate.value : null,
                tripType: isRoundTrip ? '往返' : '单程',
                cabinClass: selectedCabin,
                adults: adults,
                children: children,
                totalPrice: totalPrice ? totalPrice.textContent : 0,
                contactName: contactName.value,
                contactPhone: contactPhone.value,
                contactEmail: contactEmail ? contactEmail.value : '',
                bookingTime: new Date().toLocaleString()
            };

            var bookings = JSON.parse(localStorage.getItem('ticketBookings') || '[]');
            bookings.push(bookingInfo);
            localStorage.setItem('ticketBookings', JSON.stringify(bookings));

            alert('预订成功！\n\n' +
                '预订信息：\n' +
                '------------------------\n' +
                '航线：' + fromCity.value + ' → ' + toCity.value + '\n' +
                '类型：' + (isRoundTrip ? '往返' : '单程') + '\n' +
                '出发日期：' + fromDate.value +
                (isRoundTrip ? '\n返回日期：' + returnDate.value : '') + '\n' +
                '舱位：' + selectedCabin + '\n' +
                '人数：成人' + adults + '人，儿童' + children + '人\n' +
                '------------------------\n' +
                '总价：¥' + (totalPrice ? totalPrice.textContent : 0) + '\n' +
                '------------------------\n' +
                '预订已保存到本地，请妥善保存您的信息！');
        });
    }

    var reserveLinks = document.querySelectorAll('.list_news table .reserve');
    reserveLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var row = this.closest('tr');
            var fromCity = row.getAttribute('data-from');
            var toCity = row.getAttribute('data-to');
            var price = row.getAttribute('data-price');
            var cells = row.querySelectorAll('td');

            if (fromCity && fromCitySelect) {
                fromCitySelect.value = fromCity;
            }
            if (toCity && toCitySelect) {
                toCitySelect.value = toCity;
            }
            calculatePrice();

            alert('已为您填充航班信息，请继续填写乘客信息完成预订！\n\n' +
                '航线：' + (cells[0] ? cells[0].textContent : '') + '\n' +
                '价格：' + (cells[2] ? cells[2].textContent : ''));
        });
    });
}
