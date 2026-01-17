# Calorie Deficit Calculator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a pure static HTML/JS web application that calculates daily caloric deficit based on food intake and exercise.

**Architecture:** Single-page application with localStorage for user data, embedded JSON food database (~49k records), and client-side calculations. No backend server required.

**Tech Stack:** Pure HTML + JavaScript (ES6+), CSS, Cloudflare Pages for hosting

---

## Task 1: Project Structure Setup

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `js/app.js`
- Create: `js/food-data.js`
- Create: `README.md`

**Step 1: Create basic HTML skeleton**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>热量缺口计算器</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <header>
        <h1>热量缺口计算器</h1>
        <button id="helpBtn" class="btn-icon">?</button>
    </header>
    <main>
        <!-- Personal Info Section -->
        <section id="personalInfo" class="section">
            <h2>个人信息</h2>
            <form id="personalForm">
                <div class="form-group">
                    <label>性别</label>
                    <label><input type="radio" name="gender" value="male" required> 男</label>
                    <label><input type="radio" name="gender" value="female"> 女</label>
                </div>
                <div class="form-group">
                    <label>年龄</label>
                    <input type="number" id="age" min="1" max="120" required>
                </div>
                <div class="form-group">
                    <label>身高 (cm)</label>
                    <input type="number" id="height" min="50" max="250" required>
                </div>
                <div class="form-group">
                    <label>体重 (kg)</label>
                    <input type="number" id="weight" min="20" max="300" required>
                </div>
                <div class="form-group">
                    <label>活动系数</label>
                    <select id="activityLevel" required>
                        <option value="1.2">久坐不动 (1.2)</option>
                        <option value="1.375">轻度活动 (1.375)</option>
                        <option value="1.55">中度活动 (1.55)</option>
                        <option value="1.725">高度活动 (1.725)</option>
                    </select>
                </div>
                <button type="submit" class="btn-primary">保存</button>
            </form>
            <div id="bmrResult" class="result-box hidden">
                <p>基础代谢 (BMR): <span id="bmrValue">0</span> kcal</p>
                <p>每日总消耗 (TDEE): <span id="tdeeValue">0</span> kcal</p>
            </div>
        </section>

        <!-- Daily Log Section -->
        <section id="dailyLog" class="section">
            <h2>每日记录</h2>
            <div id="foodSection">
                <h3>食物</h3>
                <div class="search-box">
                    <input type="text" id="foodSearch" placeholder="搜索食物...">
                    <div id="foodSuggestions" class="suggestions"></div>
                </div>
                <div id="selectedFood" class="selected-item hidden">
                    <p id="selectedFoodName">食物名称</p>
                    <input type="number" id="foodWeight" placeholder="重量 (g)" min="1">
                    <p>卡路里: <span id="foodCalories">0</span></p>
                    <button id="addFoodBtn" class="btn-primary">添加</button>
                </div>
            </div>
            <div id="exerciseSection">
                <h3>运动</h3>
                <form id="exerciseForm">
                    <input type="text" id="exerciseName" placeholder="运动名称" required>
                    <input type="number" id="exerciseCalories" placeholder="消耗卡路里" min="1" required>
                    <button type="submit" class="btn-primary">添加</button>
                </form>
            </div>
            <div id="logList">
                <h3>已添加项目</h3>
                <div id="foodList"></div>
                <div id="exerciseList"></div>
            </div>
        </section>

        <!-- Results Section -->
        <section id="results" class="section">
            <h2>结果</h2>
            <div class="result-row">
                <span>总摄入:</span>
                <span id="totalIntake">0</span> kcal
            </div>
            <div class="result-row">
                <span>基础代谢 (BMR):</span>
                <span id="resultBmr">0</span> kcal
            </div>
            <div class="result-row">
                <span>活动系数:</span>
                <span id="resultActivity">1.2</span>
            </div>
            <div class="result-row">
                <span>每日总消耗 (TDEE):</span>
                <span id="resultTdee">0</span> kcal
            </div>
            <div class="result-row">
                <span>运动消耗:</span>
                <span id="exerciseBurn">0</span> kcal
            </div>
            <div class="result-row highlight">
                <span>热量缺口:</span>
                <span id="calorieDeficit">0</span> kcal
            </div>
        </section>
    </main>

    <!-- Help Modal -->
    <div id="helpModal" class="modal hidden">
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>帮助</h2>
            <h3>数据来源</h3>
            <p>所有食物营养数据来源于 <strong>美国农业部食品数据中心 (USDA FoodData Central)</strong>。数据基于每100克食物的可食用部分，包括：卡路里、蛋白质、脂肪、碳水化合物。</p>
            <h3>计算公式</h3>
            <p><strong>1. 基础代谢率（Mifflin-St Jeor 公式）</strong></p>
            <code>男性: (10 × 体重kg) + (6.25 × 身高cm) - (5 × 年龄) + 5</code><br>
            <code>女性: (10 × 体重kg) + (6.25 × 身高cm) - (5 × 年龄) - 161</code>
            <p><strong>2. 每日总消耗（TDEE）</strong></p>
            <code>TDEE = BMR × 活动系数</code>
            <p><strong>3. 热量缺口</strong></p>
            <code>缺口 = TDEE - 食物总摄入 - 手动运动消耗</code>
            <h3>活动系数对照表</h3>
            <table>
                <tr><th>活动等级</th><th>系数</th></tr>
                <tr><td>久坐不动</td><td>1.2</td></tr>
                <tr><td>轻度活动</td><td>1.375</td></tr>
                <tr><td>中度活动</td><td>1.55</td></tr>
                <tr><td>高度活动</td><td>1.725</td></tr>
            </table>
            <h3>隐私说明</h3>
            <p>本应用所有数据仅存储在您的浏览器本地，不会上传到任何服务器。清除浏览器数据可完全删除所有记录。</p>
        </div>
    </div>

    <script src="js/food-data.js"></script>
    <script src="js/app.js"></script>
</body>
</html>
```

**Step 2: Create basic CSS**

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    line-height: 1.6;
    color: #333;
    background: #f5f5f5;
    padding: 20px;
    max-width: 800px;
    margin: 0 auto;
}

header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    padding-bottom: 15px;
    border-bottom: 2px solid #ddd;
}

.btn-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #007bff;
    color: white;
    border: none;
    cursor: pointer;
    font-size: 18px;
}

.section {
    background: white;
    padding: 20px;
    margin-bottom: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.form-group {
    margin-bottom: 15px;
}

.form-group label {
    display: block;
    margin-bottom: 5px;
    font-weight: 500;
}

.form-group input[type="number"],
.form-group select,
.form-group input[type="text"] {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
}

.form-group input[type="radio"] {
    margin-right: 5px;
}

.btn-primary {
    background: #007bff;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
}

.btn-primary:hover {
    background: #0056b3;
}

.result-box {
    background: #f0f8ff;
    padding: 15px;
    border-radius: 4px;
    margin-top: 15px;
}

.search-box {
    position: relative;
    margin-bottom: 15px;
}

.search-box input {
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
}

.suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #ddd;
    border-top: none;
    max-height: 200px;
    overflow-y: auto;
    z-index: 100;
}

.suggestion-item {
    padding: 10px;
    cursor: pointer;
    border-bottom: 1px solid #eee;
}

.suggestion-item:hover {
    background: #f5f5f5;
}

.selected-item {
    background: #f9f9f9;
    padding: 15px;
    border-radius: 4px;
    margin-bottom: 15px;
}

#logList > div {
    margin-top: 15px;
}

.log-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    background: #f9f9f9;
    margin-bottom: 8px;
    border-radius: 4px;
}

.log-item button {
    background: #dc3545;
    color: white;
    border: none;
    padding: 5px 10px;
    border-radius: 4px;
    cursor: pointer;
}

.result-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #eee;
}

.result-row.highlight {
    font-size: 20px;
    font-weight: bold;
    padding: 15px 0;
    margin-top: 10px;
    border-top: 2px solid #007bff;
    border-bottom: none;
}

.modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    padding: 30px;
    border-radius: 8px;
    max-width: 600px;
    max-height: 80vh;
    overflow-y: auto;
}

.close {
    float: right;
    font-size: 28px;
    cursor: pointer;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0;
}

table th, table td {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: left;
}

.hidden {
    display: none !important;
}
```

**Step 3: Create basic app.js skeleton**

```javascript
// App state
let state = {
    personalInfo: null,
    foods: [],
    exercises: []
};

// Load from localStorage
function loadState() {
    const saved = localStorage.getItem('calorieCalculator');
    if (saved) {
        state = JSON.parse(saved);
    }
}

// Save to localStorage
function saveState() {
    localStorage.setItem('calorieCalculator', JSON.stringify(state));
}

// Calculate BMR using Mifflin-St Jeor formula
function calculateBMR(gender, age, height, weight) {
    const base = (10 * weight) + (6.25 * height) - (5 * age);
    return gender === 'male' ? base + 5 : base - 161;
}

// Calculate TDEE
function calculateTDEE(bmr, activityLevel) {
    return bmr * parseFloat(activityLevel);
}

// Update results
function updateResults() {
    if (!state.personalInfo) return;

    const { gender, age, height, weight, activityLevel } = state.personalInfo;
    const bmr = calculateBMR(gender, age, height, weight);
    const tdee = calculateTDEE(bmr, activityLevel);
    const totalFoodCalories = state.foods.reduce((sum, f) => sum + f.calories, 0);
    const totalExerciseBurn = state.exercises.reduce((sum, e) => sum + e.calories, 0);
    const deficit = tdee - totalFoodCalories - totalExerciseBurn;

    // Update UI
    document.getElementById('resultBmr').textContent = Math.round(bmr);
    document.getElementById('resultActivity').textContent = activityLevel;
    document.getElementById('resultTdee').textContent = Math.round(tdee);
    document.getElementById('totalIntake').textContent = Math.round(totalFoodCalories);
    document.getElementById('exerciseBurn').textContent = Math.round(totalExerciseBurn);

    const deficitEl = document.getElementById('calorieDeficit');
    deficitEl.textContent = Math.round(deficit);
    deficitEl.className = deficit > 0 ? 'positive' : deficit < 0 ? 'negative' : 'neutral';
}

// Initialize app
function init() {
    loadState();
    setupEventListeners();
    renderLogList();
    updateResults();
}

// Setup event listeners
function setupEventListeners() {
    // TODO: Add event listeners
}

// Render log lists
function renderLogList() {
    // TODO: Implement
}

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
```

**Step 4: Create empty food-data.js placeholder**

```javascript
// Food database - will be populated from SQLite
const FOOD_DATABASE = [];

// Export for use
window.FOOD_DATABASE = FOOD_DATABASE;
```

**Step 5: Create README.md**

```markdown
# 热量缺口计算器

基于美国农业部食品数据中心的热量缺口计算工具。

## 功能

- 计算基础代谢率（Mifflin-St Jeor 公式）
- 食物热量查询与记录
- 运动消耗手动录入
- 实时计算热量缺口

## 部署

1. 推送到 GitHub 仓库
2. 在 Cloudflare Pages 连接仓库
3. 构建设置：无需构建命令，输出目录为根目录
4. 部署

## 隐私

所有数据仅存储在浏览器本地，不上传服务器。
```

**Step 6: Commit initial structure**

```bash
git add index.html css/style.css js/app.js js/food-data.js README.md
git commit -m "feat: initial project structure

- Add HTML skeleton with sections for personal info, daily log, results
- Add basic CSS styling
- Add app.js skeleton with core function placeholders
- Add README.md with deployment instructions"
```

---

## Task 2: Convert Food Database to JSON

**Files:**
- Modify: `.worktrees/calculator/js/food-data.js`
- Use: `../food_database.db`

**Step 1: Export SQLite to JSON**

```bash
cd /Users/sam/Documents/projects/.worktrees/calculator
sqlite3 ../food_database.db "SELECT id, name, calories, protein, fat, carbs FROM food;" > food_data.txt
```

**Step 2: Check the exported data**

```bash
head -20 food_data.txt
```

**Step 3: Convert to JSON array**

Create a temporary conversion script:

```bash
cat > convert_db.js << 'EOF'
const fs = require('fs');
const Database = require('better-sqlite3');
const db = new Database('../food_database.db');

const foods = db.prepare('SELECT id, name, calories, protein, fat, carbs FROM food').all();
console.log('const FOOD_DATABASE = ' + JSON.stringify(foods, null, 2) + ';');
console.log('window.FOOD_DATABASE = FOOD_DATABASE;');
```
```

**Step 4: Run Node.js conversion (or use sqlite3 directly)**

```bash
# Install better-sqlite3 if needed
npm install better-sqlite3

# Run conversion
node convert_db.js > js/food-data.js
```

**Step 5: Alternative: Use sqlite3 json output**

```bash
# Use sqlite3's JSON export
sqlite3 ../food_database.db << 'EOF'
.mode json
.output food_data.json
SELECT id, name, calories, protein, fat, carbs FROM food;
.quit
EOF

# Then format and wrap in JavaScript
cat food_data.json | head -c 500
```

**Step 6: Final conversion using sqlite3 shell**

```bash
cd /Users/sam/Documents/projects/.worktrees/calculator
sqlite3 ../food_database.db << 'SQL'
.mode json
.output food_data.json
SELECT id, name, calories, protein, fat, carbs FROM food;
.quit
SQL

# Add JavaScript wrapper
echo 'const FOOD_DATABASE = ' > js/food-data.js
cat food_data.json >> js/food-data.js
echo ';' >> js/food-data.js
echo 'window.FOOD_DATABASE = FOOD_DATABASE;' >> js/food-data.js
```

**Step 7: Verify the generated file**

```bash
head -10 js/food-data.js
wc -l js/food-data.js
```

**Step 8: Clean up temp files**

```bash
rm -f food_data.json convert_db.js
```

**Step 9: Commit**

```bash
git add js/food-data.js
git commit -m "feat: convert food database to JSON

- Export 49,520 food records from SQLite to JSON
- Include id, name, calories, protein, fat, carbs"
```

---

## Task 3: Implement Personal Info Form

**Files:**
- Modify: `.worktrees/calculator/js/app.js`

**Step 1: Add personal info form submission handler**

Add to `setupEventListeners()`:

```javascript
// Personal info form
const personalForm = document.getElementById('personalForm');
personalForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(personalForm);
    state.personalInfo = {
        gender: formData.get('gender'),
        age: parseInt(formData.get('age')),
        height: parseFloat(formData.get('height')),
        weight: parseFloat(formData.get('weight')),
        activityLevel: formData.get('activityLevel')
    };

    saveState();
    updatePersonalInfoDisplay();
    updateResults();
});
```

**Step 2: Add updatePersonalInfoDisplay function**

```javascript
function updatePersonalInfoDisplay() {
    if (!state.personalInfo) return;

    const { gender, age, height, weight, activityLevel } = state.personalInfo;
    const bmr = calculateBMR(gender, age, height, weight);
    const tdee = calculateTDEE(bmr, activityLevel);

    document.getElementById('bmrValue').textContent = Math.round(bmr);
    document.getElementById('tdeeValue').textContent = Math.round(tdee);
    document.getElementById('bmrResult').classList.remove('hidden');

    // Restore form values
    document.querySelector(`input[name="gender"][value="${gender}"]`).checked = true;
    document.getElementById('age').value = age;
    document.getElementById('height').value = height;
    document.getElementById('weight').value = weight;
    document.getElementById('activityLevel').value = activityLevel;
}
```

**Step 3: Load personal info on init**

Modify `init()` function:

```javascript
function init() {
    loadState();
    if (state.personalInfo) {
        updatePersonalInfoDisplay();
    }
    setupEventListeners();
    renderLogList();
    updateResults();
}
```

**Step 4: Test by opening in browser**

```bash
cd /Users/sam/Documents/projects/.worktrees/calculator
python3 -m http.server 8000
```

Then open http://localhost:8000 in browser and fill in personal info.

**Step 5: Commit**

```bash
git add js/app.js
git commit -m "feat: implement personal info form

- Add form submission handler to save personal data
- Add updatePersonalInfoDisplay to show BMR/TDEE results
- Load saved personal info on app init"
```

---

## Task 4: Implement Food Search

**Files:**
- Modify: `.worktrees/calculator/js/app.js`

**Step 1: Add search functionality**

```javascript
// Search food database
function searchFood(query) {
    if (!query || query.length < 1) return [];
    const q = query.toLowerCase();
    return FOOD_DATABASE.filter(food =>
        food.name.toLowerCase().includes(q)
    ).slice(0, 20); // Limit to 20 results
}

// Show food suggestions
function showSuggestions(query) {
    const suggestions = document.getElementById('foodSuggestions');
    const results = searchFood(query);

    if (results.length === 0) {
        suggestions.innerHTML = '<div class="suggestion-item">未找到匹配的食物</div>';
        return;
    }

    suggestions.innerHTML = results.map(food => `
        <div class="suggestion-item" data-id="${food.id}">
            <strong>${food.name}</strong> - ${food.calories} kcal/100g
            <br><small>蛋白质: ${food.protein}g | 脂肪: ${food.fat}g | 碳水: ${food.carbs}g</small>
        </div>
    `).join('');

    // Add click handlers
    suggestions.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', function() {
            const foodId = parseInt(this.dataset.id);
            selectFood(foodId);
            suggestions.innerHTML = '';
            document.getElementById('foodSearch').value = '';
        });
    });
}

// Select a food item
function selectFood(foodId) {
    const food = FOOD_DATABASE.find(f => f.id === foodId);
    if (!food) return;

    window.selectedFood = food;

    document.getElementById('selectedFoodName').textContent = `${food.name} (${food.calories} kcal/100g)`;
    document.getElementById('foodWeight').value = 100;
    document.getElementById('foodCalories').textContent = food.calories;
    document.getElementById('selectedFood').classList.remove('hidden');
}
```

**Step 2: Add search input event listener**

Add to `setupEventListeners()`:

```javascript
// Food search
const foodSearch = document.getElementById('foodSearch');
let searchTimeout;

foodSearch.addEventListener('input', function(e) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        showSuggestions(e.target.value);
    }, 300);
});

// Food weight change
document.getElementById('foodWeight').addEventListener('input', function() {
    if (!window.selectedFood) return;
    const weight = parseFloat(this.value) || 0;
    const calories = (window.selectedFood.calories / 100) * weight;
    document.getElementById('foodCalories').textContent = Math.round(calories);
});
```

**Step 3: Test food search**

Open browser and try searching for "米饭", "鸡蛋", "牛肉" etc.

**Step 4: Commit**

```bash
git add js/app.js
git commit -m "feat: implement food search functionality

- Add search function to filter food database
- Show suggestions with nutrition info
- Handle food selection and calorie calculation by weight"
```

---

## Task 5: Implement Add Food

**Files:**
- Modify: `.worktrees/calculator/js/app.js`

**Step 1: Add add food handler**

Add to `setupEventListeners()`:

```javascript
// Add food button
document.getElementById('addFoodBtn').addEventListener('click', function() {
    if (!window.selectedFood) return;

    const weight = parseFloat(document.getElementById('foodWeight').value) || 0;
    if (weight <= 0) {
        alert('请输入有效的重量');
        return;
    }

    const foodEntry = {
        id: Date.now(),
        name: window.selectedFood.name,
        weight: weight,
        calories: (window.selectedFood.calories / 100) * weight,
        foodId: window.selectedFood.id
    };

    state.foods.push(foodEntry);
    saveState();
    renderLogList();
    updateResults();

    // Reset selection
    document.getElementById('selectedFood').classList.add('hidden');
    window.selectedFood = null;
});
```

**Step 2: Implement renderLogList function**

```javascript
function renderLogList() {
    // Render food list
    const foodList = document.getElementById('foodList');
    if (state.foods.length === 0) {
        foodList.innerHTML = '<p class="empty">暂无食物记录</p>';
    } else {
        foodList.innerHTML = state.foods.map(food => `
            <div class="log-item" data-id="${food.id}">
                <div>
                    <strong>${food.name}</strong>
                    <br><small>${food.weight}g - ${Math.round(food.calories)} kcal</small>
                </div>
                <button class="delete-btn" data-type="food" data-id="${food.id}">删除</button>
            </div>
        `).join('');
    }

    // Render exercise list
    const exerciseList = document.getElementById('exerciseList');
    if (state.exercises.length === 0) {
        exerciseList.innerHTML = '<p class="empty">暂无运动记录</p>';
    } else {
        exerciseList.innerHTML = state.exercises.map(exercise => `
            <div class="log-item" data-id="${exercise.id}">
                <div>
                    <strong>${exercise.name}</strong>
                    <br><small>${exercise.calories} kcal</small>
                </div>
                <button class="delete-btn" data-type="exercise" data-id="${exercise.id}">删除</button>
            </div>
        `).join('');
    }

    // Add delete handlers
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const type = this.dataset.type;
            const id = parseInt(this.dataset.id);
            deleteItem(type, id);
        });
    });
}
```

**Step 3: Add deleteItem function**

```javascript
function deleteItem(type, id) {
    if (type === 'food') {
        state.foods = state.foods.filter(f => f.id !== id);
    } else {
        state.exercises = state.exercises.filter(e => e.id !== id);
    }
    saveState();
    renderLogList();
    updateResults();
}
```

**Step 4: Test adding foods**

Open browser, search and add multiple foods, check list updates.

**Step 5: Commit**

```bash
git add js/app.js
git commit -m "feat: implement add food functionality

- Add food entry with weight-based calorie calculation
- Implement renderLogList to show foods and exercises
- Add delete functionality for food items"
```

---

## Task 6: Implement Exercise Form

**Files:**
- Modify: `.worktrees/calculator/js/app.js`

**Step 1: Add exercise form handler**

Add to `setupEventListeners()`:

```javascript
// Exercise form
const exerciseForm = document.getElementById('exerciseForm');
exerciseForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('exerciseName').value.trim();
    const calories = parseFloat(document.getElementById('exerciseCalories').value);

    if (!name || calories <= 0) {
        alert('请填写完整的运动信息');
        return;
    }

    const exerciseEntry = {
        id: Date.now(),
        name: name,
        calories: calories
    };

    state.exercises.push(exerciseEntry);
    saveState();
    renderLogList();
    updateResults();

    // Reset form
    exerciseForm.reset();
});
```

**Step 2: Test exercise functionality**

Open browser and try adding exercises.

**Step 3: Commit**

```bash
git add js/app.js
git commit -m "feat: implement exercise form

- Add exercise entry with name and calories
- Reset form after submission
- Update results immediately"
```

---

## Task 7: Implement Help Modal

**Files:**
- Modify: `.worktrees/calculator/js/app.js`

**Step 1: Add help modal handlers**

Add to `setupEventListeners()`:

```javascript
// Help modal
const helpBtn = document.getElementById('helpBtn');
const helpModal = document.getElementById('helpModal');
const closeBtn = document.querySelector('.close');

helpBtn.addEventListener('click', () => {
    helpModal.classList.remove('hidden');
});

closeBtn.addEventListener('click', () => {
    helpModal.classList.add('hidden');
});

helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) {
        helpModal.classList.add('hidden');
    }
});
```

**Step 2: Test help modal**

Open browser and click the "?" button.

**Step 3: Commit**

```bash
git add js/app.js
git commit -m "feat: implement help modal

- Add open/close functionality for help modal
- Close on clicking close button or outside modal"
```

---

## Task 8: Add CSS Styles for Results

**Files:**
- Modify: `.worktrees/calculator/css/style.css`

**Step 1: Add result color styles**

```css
#calorieDeficit.positive {
    color: #28a745;
}

#calorieDeficit.negative {
    color: #dc3545;
}

#calorieDeficit.neutral {
    color: #6c757d;
}

.empty {
    color: #999;
    font-style: italic;
}
```

**Step 2: Test result colors**

Add food entries and see if deficit shows correct colors.

**Step 3: Commit**

```bash
git add css/style.css
git commit -m "feat: add color coding for calorie deficit

- Green for positive deficit (burning more)
- Red for negative deficit (eating more)
- Gray for neutral (balanced)"
```

---

## Task 9: Add Responsive Design

**Files:**
- Modify: `.worktrees/calculator/css/style.css`

**Step 1: Add media queries**

```css
@media (max-width: 600px) {
    body {
        padding: 10px;
    }

    header h1 {
        font-size: 20px;
    }

    .section {
        padding: 15px;
    }

    .result-row {
        font-size: 14px;
    }

    .result-row.highlight {
        font-size: 16px;
    }

    .modal-content {
        padding: 20px;
        max-width: 90%;
    }
}
```

**Step 2: Test on mobile**

Use browser dev tools to test responsive layout.

**Step 3: Commit**

```bash
git add css/style.css
git commit -m "feat: add responsive design for mobile

- Add media query for screens under 600px
- Adjust font sizes and padding for mobile"
```

---

## Task 10: Final Testing and Polish

**Files:**
- Modify: `.worktrees/calculator/js/app.js`
- Modify: `.worktrees/calculator/css/style.css`

**Step 1: Add clear data functionality**

Add to HTML (index.html) - add a button in personal info section:

```html
<button type="button" id="clearDataBtn" class="btn-secondary">清除所有数据</button>
```

Add CSS:

```css
.btn-secondary {
    background: #6c757d;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
    margin-left: 10px;
}

.btn-secondary:hover {
    background: #545b62;
}
```

Add JS:

```javascript
// Clear data button
document.getElementById('clearDataBtn').addEventListener('click', function() {
    if (confirm('确定要清除所有数据吗？此操作不可恢复。')) {
        localStorage.removeItem('calorieCalculator');
        state = { personalInfo: null, foods: [], exercises: [] };
        saveState();
        location.reload();
    }
});
```

**Step 2: Add date display for today**

Add to results section in HTML:

```html
<div class="result-row">
    <span>日期:</span>
    <span id="currentDate">2024-01-01</span>
</div>
```

Add to `init()`:

```javascript
document.getElementById('currentDate').textContent = new Date().toLocaleDateString('zh-CN');
```

**Step 3: Final testing checklist**

- [ ] Personal info form saves and loads correctly
- [ ] BMR/TDEE calculation is accurate
- [ ] Food search works with Chinese characters
- [ ] Adding food updates the list and results
- [ ] Exercise form works correctly
- [ ] Delete buttons work
- [ ] Help modal opens/closes
- [ ] Data persists after page refresh
- [ ] Clear data button works
- [ ] Responsive design on mobile

**Step 4: Final commit**

```bash
git add .
git commit -m "feat: final polish and testing

- Add clear data button with confirmation
- Add current date display
- Complete all functionality testing"
```

---

## Task 11: Prepare for Cloudflare Pages Deployment

**Files:**
- Modify: `.worktrees/calculator/README.md`

**Step 1: Update README with deployment instructions**

```markdown
# 热量缺口计算器

基于美国农业部食品数据中心的热量缺口计算工具。

## 功能

- 计算基础代谢率（Mifflin-St Jeor 公式）
- 49,000+ 食物热量查询与记录
- 运动消耗手动录入
- 实时计算热量缺口

## 本地运行

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 部署到 Cloudflare Pages

1. 将代码推送到 GitHub 仓库
2. 登录 Cloudflare Dashboard
3. 进入 Pages → Create a project
4. 选择 "Connect to Git"
5. 选择你的仓库
6. 构建设置：
   - 构建命令：留空
   - 输出目录：留空（根目录）
7. 点击 "Save and Deploy"

## 隐私

所有数据仅存储在浏览器本地，不上传服务器。
清除浏览器数据或点击"清除所有数据"按钮即可删除所有记录。
```

**Step 2: Verify all files are present**

```bash
ls -la
ls -la css/
ls -la js/
```

**Step 3: Final commit**

```bash
git add README.md
git commit -m "docs: update README with deployment instructions"
```

---

## Summary

After completing all tasks, the application will be fully functional with:

1. ✅ Personal info form with BMR/TDEE calculation
2. ✅ Food database search (49,000+ foods)
3. ✅ Food intake tracking
4. ✅ Exercise tracking (manual input)
5. ✅ Real-time calorie deficit calculation
6. ✅ Local storage persistence
7. ✅ Help modal with formulas and data source
8. ✅ Responsive design
9. ✅ Ready for Cloudflare Pages deployment
