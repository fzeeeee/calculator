// 全局状态
let personalInfo = null;
let foodList = [];
let exerciseList = [];
let selectedFood = null;

// METs 运动数据库 (数据来源: The Compendium of Physical Activities)
const metsDatabase = [
    { name: '步行 - 慢走 (3.2 km/h)', mets: 2.5 },
    { name: '步行 - 中速 (5.0 km/h)', mets: 4.0 },
    { name: '步行 - 快走 (6.4 km/h)', mets: 5.0 },
    { name: '跑步 - 慢跑 (8.0 km/h)', mets: 8.0 },
    { name: '跑步 - 中速 (9.7 km/h)', mets: 10.0 },
    { name: '跑步 - 快跑 (11.3 km/h)', mets: 12.0 },
    { name: '骑行 - 休闲 (<16 km/h)', mets: 4.0 },
    { name: '骑行 - 中等 (16-19 km/h)', mets: 6.0 },
    { name: '骑行 - 剧烈 (>20 km/h)', mets: 10.0 },
    { name: '游泳 - 休闲', mets: 6.0 },
    { name: '游泳 - 中等强度', mets: 8.0 },
    { name: '游泳 - 快速/自由泳', mets: 10.0 },
    { name: '跳绳', mets: 12.3 },
    { name: '跳绳 - 快速', mets: 12.3 },
    { name: '瑜伽', mets: 2.5 },
    { name: '普拉提', mets: 3.0 },
    { name: '力量训练 - 轻度', mets: 3.0 },
    { name: '力量训练 - 中度', mets: 5.0 },
    { name: '力量训练 - 剧烈', mets: 6.0 },
    { name: '有氧操', mets: 6.0 },
    { name: 'HIIT 高强度间歇', mets: 8.0 },
    { name: '羽毛球 - 休闲', mets: 4.5 },
    { name: '羽毛球 - 比赛', mets: 7.0 },
    { name: '网球', mets: 7.0 },
    { name: '乒乓球', mets: 4.0 },
    { name: '篮球', mets: 8.0 },
    { name: '足球', mets: 7.0 },
    { name: '排球', mets: 4.0 },
    { name: '登山', mets: 7.0 },
    { name: '爬山', mets: 6.0 },
    { name: '滑雪 - 下坡', mets: 5.0 },
    { name: '滑雪 - 越野', mets: 9.0 },
    { name: '滑冰', mets: 5.5 },
    { name: '跳舞 - 休闲', mets: 3.0 },
    { name: '跳舞 - 剧烈', mets: 6.0 },
    { name: '椭圆机', mets: 5.0 },
    { name: '划船机', mets: 7.0 },
    { name: '跳绳', mets: 12.3 },
    { name: '拳击', mets: 12.0 },
    { name: '拳击 - 沙袋', mets: 7.8 },
    { name: '太极', mets: 3.0 },
    { name: '武术', mets: 6.0 },
    { name: '瑜伽 - 高温瑜伽', mets: 4.0 },
    { name: '爬楼梯', mets: 8.0 },
    { name: '下楼梯', mets: 3.0 },
    { name: '园艺/除草', mets: 4.5 },
    { name: '清洁大扫除', mets: 3.5 },
    { name: '打扫房间', mets: 3.0 }
];

// DOM 元素引用
const elements = {
    // 面板
    personalInfoPanel: document.getElementById('personalInfoPanel'),
    personalInfoForm: document.getElementById('personalInfoForm'),
    bmrDisplay: document.getElementById('bmrDisplay'),
    bmrValue: document.getElementById('bmrValue'),

    // 食物相关
    foodSearch: document.getElementById('foodSearch'),
    foodResults: document.getElementById('foodResults'),
    foodWeight: document.getElementById('foodWeight'),
    addFoodBtn: document.getElementById('addFoodBtn'),
    foodList: document.getElementById('foodList'),

    // 运动相关
    exerciseName: document.getElementById('exerciseName'),
    exerciseCalories: document.getElementById('exerciseCalories'),
    addExerciseBtn: document.getElementById('addExerciseBtn'),
    exerciseList: document.getElementById('exerciseList'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    manualExerciseInput: document.getElementById('manualExerciseInput'),
    metsExerciseInput: document.getElementById('metsExerciseInput'),
    metsExercise: document.getElementById('metsExercise'),
    metsDuration: document.getElementById('metsDuration'),
    metsPreview: document.getElementById('metsPreview'),
    addMetsExerciseBtn: document.getElementById('addMetsExerciseBtn'),

    // 结果相关
    totalIntake: document.getElementById('totalIntake'),
    resultBmr: document.getElementById('resultBmr'),
    resultActivity: document.getElementById('resultActivity'),
    resultTdee: document.getElementById('resultTdee'),
    totalExercise: document.getElementById('totalExercise'),
    calorieDeficit: document.getElementById('calorieDeficit'),

    // 按钮
    helpBtn: document.getElementById('helpBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    helpModal: document.getElementById('helpModal')
};

// 初始化
function init() {
    loadData();
    populateMetsSelect();
    setupEventListeners();
    updateUI();
    // 默认展开个人信息面板
    if (!personalInfo) {
        expandPanel('personalInfoPanel');
    }
}

// 填充 METs 运动选择下拉框
function populateMetsSelect() {
    elements.metsExercise.innerHTML = '<option value="">请选择运动类型</option>' +
        metsDatabase.map(mets =>
            `<option value="${mets.mets}" data-name="${mets.name}">${mets.name}</option>`
        ).join('');
}

// 加载数据
function loadData() {
    personalInfo = JSON.parse(localStorage.getItem('personalInfo')) || null;
    foodList = JSON.parse(localStorage.getItem('foodList')) || [];
    exerciseList = JSON.parse(localStorage.getItem('exerciseList')) || [];

    // 检查是否需要重置每日记录（早上6点）
    checkAndResetDailyLog();

    // 填充个人信息表单
    if (personalInfo) {
        const formData = personalInfo;
        const genderInput = document.querySelector(`input[name="gender"][value="${formData.gender}"]`);
        if (genderInput) genderInput.checked = true;
        document.getElementById('age').value = formData.age;
        document.getElementById('height').value = formData.height;
        document.getElementById('weight').value = formData.weight;
        document.getElementById('activity').value = formData.activity;
    }
}

// 检查并重置每日记录（早上6点）
function checkAndResetDailyLog() {
    const lastResetDate = localStorage.getItem('lastResetDate');
    const now = new Date();
    const currentDate = now.toDateString();

    // 获取当前小时，如果是早上6点或之后且日期不同，则重置
    const currentHour = now.getHours();
    const isAfter6AM = currentHour >= 6;

    if (lastResetDate) {
        const lastReset = new Date(lastResetDate);
        const lastResetHour = lastReset.getHours();
        const wasAfter6AM = lastResetHour >= 6;

        // 判断是否跨过了早上6点的日期边界
        let shouldReset = false;

        if (lastResetDate !== currentDate) {
            // 日期不同，判断是否需要重置
            if (wasAfter6AM && !isAfter6AM) {
                // 昨天是6点后，今天还没到6点，不需要重置
                shouldReset = false;
            } else {
                // 其他情况（如昨天没到6点，今天到了6点）需要重置
                shouldReset = true;
            }
        }

        if (shouldReset) {
            foodList = [];
            exerciseList = [];
            saveData();
        }
    }

    // 更新最后重置时间
    if (!lastResetDate || lastResetDate !== currentDate) {
        localStorage.setItem('lastResetDate', now.toISOString());
    }
}

// 保存数据
function saveData() {
    localStorage.setItem('personalInfo', JSON.stringify(personalInfo));
    localStorage.setItem('foodList', JSON.stringify(foodList));
    localStorage.setItem('exerciseList', JSON.stringify(exerciseList));
}

// 设置事件监听器
function setupEventListeners() {
    // 面板折叠
    elements.personalInfoPanel.querySelector('.panel-header').addEventListener('click', () => {
        togglePanel('personalInfoPanel');
    });

    // 个人信息表单
    elements.personalInfoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        savePersonalInfo();
    });

    // 食物搜索
    elements.foodSearch.addEventListener('input', debounce(searchFood, 300));

    // 食物结果点击
    elements.foodResults.addEventListener('click', (e) => {
        const item = e.target.closest('.food-results-item');
        if (item) {
            selectFood(item.dataset.foodId);
        }
    });

    // 添加食物
    elements.addFoodBtn.addEventListener('click', addFood);

    // 添加运动
    elements.addExerciseBtn.addEventListener('click', addExercise);

    // 运动选项卡切换
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            elements.manualExerciseInput.classList.remove('active');
            elements.metsExerciseInput.classList.remove('active');
            if (tab === 'manual') {
                elements.manualExerciseInput.classList.add('active');
            } else {
                elements.metsExerciseInput.classList.add('active');
            }
        });
    });

    // METs 运动选择变化时更新预览
    elements.metsExercise.addEventListener('change', updateMetsPreview);
    elements.metsDuration.addEventListener('input', updateMetsPreview);

    // 添加 METs 运动
    elements.addMetsExerciseBtn.addEventListener('click', addMetsExercise);

    // 清除所有数据
    elements.clearAllBtn.addEventListener('click', clearAllData);

    // 帮助模态框
    elements.helpBtn.addEventListener('click', () => {
        elements.helpModal.classList.add('show');
    });

    elements.helpModal.addEventListener('click', (e) => {
        if (e.target === elements.helpModal) {
            closeModal();
        }
    });

    // 点击外部关闭食物搜索结果
    document.addEventListener('click', (e) => {
        if (!elements.foodSearch.contains(e.target) && !elements.foodResults.contains(e.target)) {
            elements.foodResults.classList.remove('show');
            elements.foodResults.classList.add('hidden');
        }
    });

    // 键盘事件 - 添加运动
    elements.exerciseCalories.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addExercise();
    });

    // 键盘事件 - 添加食物
    elements.foodWeight.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addFood();
    });
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 面板切换
function togglePanel(panelId) {
    const panel = document.getElementById(panelId);
    const header = panel.querySelector('.panel-header');
    const content = panel.querySelector('.panel-content');

    header.classList.toggle('collapsed');
    content.classList.toggle('hidden');
}

function expandPanel(panelId) {
    const panel = document.getElementById(panelId);
    const header = panel.querySelector('.panel-header');
    const content = panel.querySelector('.panel-content');

    header.classList.remove('collapsed');
    content.classList.remove('hidden');
}

// 关闭模态框
function closeModal() {
    elements.helpModal.classList.remove('show');
}

// 搜索食物
function searchFood() {
    const query = elements.foodSearch.value.trim().toLowerCase();

    if (!query) {
        elements.foodResults.classList.remove('show');
        elements.foodResults.classList.add('hidden');
        selectedFood = null;
        return;
    }

    // 搜索匹配的食物
    const matches = foodDatabase.filter(food =>
        food.name.toLowerCase().includes(query)
    ).slice(0, 10); // 最多显示10个结果

    if (matches.length === 0) {
        elements.foodResults.classList.remove('show');
        elements.foodResults.classList.add('hidden');
        selectedFood = null;
        return;
    }

    // 显示搜索结果
    elements.foodResults.innerHTML = matches.map(food => `
        <div class="food-results-item" data-food-id="${food.id}">
            <div class="name">${escapeHtml(food.name)}</div>
            <div class="calories">${food.calories} kcal / 100g</div>
        </div>
    `).join('');

    elements.foodResults.classList.remove('hidden');
    requestAnimationFrame(() => {
        elements.foodResults.classList.add('show');
    });
}

// 选择食物
function selectFood(foodId) {
    const food = foodDatabase.find(f => f.id === parseInt(foodId));
    if (food) {
        selectedFood = food;
        elements.foodSearch.value = food.name;
        elements.foodResults.classList.remove('show');
        elements.foodResults.classList.add('hidden');
        elements.foodWeight.focus();
    }
}

// 添加食物
function addFood() {
    if (!selectedFood) {
        alert('请先搜索并选择食物');
        return;
    }

    const weight = parseFloat(elements.foodWeight.value);
    if (!weight || weight <= 0) {
        alert('请输入有效的食物重量');
        return;
    }

    const actualCalories = Math.round((selectedFood.calories / 100) * weight);

    foodList.push({
        id: Date.now(),
        name: selectedFood.name,
        weight: weight,
        calories: actualCalories
    });

    // 清空输入
    elements.foodSearch.value = '';
    elements.foodWeight.value = '';
    selectedFood = null;

    saveData();
    updateUI();
}

// 添加运动
function addExercise() {
    const name = elements.exerciseName.value.trim();
    const calories = parseFloat(elements.exerciseCalories.value);

    if (!name) {
        alert('请输入运动名称');
        return;
    }

    if (!calories || calories <= 0) {
        alert('请输入有效的消耗卡路里');
        return;
    }

    exerciseList.push({
        id: Date.now(),
        name: name,
        calories: calories
    });

    // 清空输入
    elements.exerciseName.value = '';
    elements.exerciseCalories.value = '';

    saveData();
    updateUI();
}

// 更新 METs 预览
function updateMetsPreview() {
    const mets = parseFloat(elements.metsExercise.value);
    const duration = parseFloat(elements.metsDuration.value);

    if (!mets || !duration || !personalInfo || !personalInfo.weight) {
        elements.metsPreview.textContent = '0';
        return;
    }

    // METs 计算公式: 卡路里 = METs × 体重(kg) × 时间(小时)
    const hours = duration / 60;
    const calories = Math.round(mets * personalInfo.weight * hours);
    elements.metsPreview.textContent = calories;
}

// 添加 METs 运动
function addMetsExercise() {
    const mets = parseFloat(elements.metsExercise.value);
    const duration = parseFloat(elements.metsDuration.value);

    if (!mets) {
        alert('请选择运动类型');
        return;
    }

    if (!duration || duration <= 0) {
        alert('请输入有效的运动时间');
        return;
    }

    if (!personalInfo || !personalInfo.weight) {
        alert('请先设置个人信息中的体重');
        return;
    }

    const selectedOption = elements.metsExercise.options[elements.metsExercise.selectedIndex];
    const exerciseName = selectedOption ? selectedOption.dataset.name : '运动';

    // 计算 METs 卡路里
    const hours = duration / 60;
    const calories = Math.round(mets * personalInfo.weight * hours);

    exerciseList.push({
        id: Date.now(),
        name: exerciseName,
        calories: calories,
        duration: duration,
        mets: mets
    });

    // 清空输入
    elements.metsExercise.value = '';
    elements.metsDuration.value = '';
    elements.metsPreview.textContent = '0';

    saveData();
    updateUI();
}

// 保存个人信息
function savePersonalInfo() {
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const age = parseInt(document.getElementById('age').value);
    const height = parseInt(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const activity = parseFloat(document.getElementById('activity').value);

    personalInfo = {
        gender,
        age,
        height,
        weight,
        activity
    };

    const bmr = calculateBMR(gender, age, height, weight);

    elements.bmrValue.textContent = bmr;
    elements.bmrDisplay.classList.remove('hidden');

    saveData();
    updateUI();

    // 保存后折叠面板
    const panel = document.getElementById('personalInfoPanel');
    const header = panel.querySelector('.panel-header');
    const content = panel.querySelector('.panel-content');
    header.classList.add('collapsed');
    content.classList.add('hidden');
}

// 计算 BMR（Mifflin-St Jeor 公式）
function calculateBMR(gender, age, height, weight) {
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    if (gender === 'male') {
        bmr += 5;
    } else {
        bmr -= 161;
    }
    return Math.round(bmr);
}

// 删除食物
function deleteFood(id) {
    foodList = foodList.filter(f => f.id !== id);
    saveData();
    updateUI();
}

// 删除运动
function deleteExercise(id) {
    exerciseList = exerciseList.filter(e => e.id !== id);
    saveData();
    updateUI();
}

// 更新 UI
function updateUI() {
    // 更新食物列表
    if (foodList.length === 0) {
        elements.foodList.innerHTML = '<p class="empty">暂无食物记录</p>';
    } else {
        elements.foodList.innerHTML = foodList.map(food => `
            <div class="item">
                <div class="item-info">
                    <div class="item-name">${escapeHtml(food.name)}</div>
                    <div class="item-detail">${food.weight}g × ${food.calories} kcal</div>
                </div>
                <button class="delete-btn" onclick="deleteFood(${food.id})">&times;</button>
            </div>
        `).join('');
    }

    // 更新运动列表
    if (exerciseList.length === 0) {
        elements.exerciseList.innerHTML = '<p class="empty">暂无运动记录</p>';
    } else {
        elements.exerciseList.innerHTML = exerciseList.map(exercise => {
            let detail = `${exercise.calories} kcal`;
            if (exercise.duration && exercise.mets) {
                detail = `${exercise.duration}分钟 × ${exercise.mets} METs = ${exercise.calories} kcal`;
            }
            return `
                <div class="item">
                    <div class="item-info">
                        <div class="item-name">${escapeHtml(exercise.name)}</div>
                        <div class="item-detail">${detail}</div>
                    </div>
                    <button class="delete-btn" onclick="deleteExercise(${exercise.id})">&times;</button>
                </div>
            `;
        }).join('');
    }

    // 计算结果
    const totalIntake = foodList.reduce((sum, f) => sum + f.calories, 0);
    const totalExercise = exerciseList.reduce((sum, e) => sum + e.calories, 0);
    let bmr = 0;
    let tdee = 0;

    if (personalInfo) {
        bmr = calculateBMR(personalInfo.gender, personalInfo.age, personalInfo.height, personalInfo.weight);
        tdee = Math.round(bmr * personalInfo.activity);
    }

    const calorieDeficit = tdee - totalIntake - totalExercise;

    // 更新结果显示
    elements.totalIntake.textContent = totalIntake;
    elements.resultBmr.textContent = bmr;
    elements.resultActivity.textContent = personalInfo ? personalInfo.activity : '1.2';
    elements.resultTdee.textContent = tdee;
    elements.totalExercise.textContent = totalExercise;
    elements.calorieDeficit.textContent = calorieDeficit;

    // 更新热量缺口颜色
    elements.calorieDeficit.classList.remove('positive', 'negative', 'neutral');
    const deficitItem = elements.calorieDeficit.closest('.result-item');
    deficitItem.classList.remove('positive', 'negative', 'neutral');

    if (calorieDeficit > 100) {
        elements.calorieDeficit.classList.add('positive');
        deficitItem.classList.add('positive');
    } else if (calorieDeficit < -100) {
        elements.calorieDeficit.classList.add('negative');
        deficitItem.classList.add('negative');
    } else {
        elements.calorieDeficit.classList.add('neutral');
        deficitItem.classList.add('neutral');
    }
}

// 清除所有数据
function clearAllData() {
    if (!confirm('确定要清除所有数据吗？此操作不可恢复。')) {
        return;
    }

    // 不清除个人信息，只清除每日记录
    foodList = [];
    exerciseList = [];

    localStorage.removeItem('foodList');
    localStorage.removeItem('exerciseList');

    // 清空表单
    elements.foodSearch.value = '';
    elements.foodWeight.value = '';
    elements.exerciseName.value = '';
    elements.exerciseCalories.value = '';
    elements.metsExercise.value = '';
    elements.metsDuration.value = '';
    elements.metsPreview.textContent = '0';

    updateUI();
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 初始化应用
init();
