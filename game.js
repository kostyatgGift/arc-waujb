// Игровая логика
class Game {
    constructor() {
        this.player = {
            username: 'Игрок' + Math.floor(Math.random() * 9999),
            level: 1,
            coins: 100,
            gems: 5,
            inventory: [],
            totalEarned: 100,
            totalSpent: 0,
            completedQuests: 0,
            referrals: 0,
            streak: 0,
            lastBonus: null,
            exp: 0,
            expToLevel: 100
        };

        this.shop = [
            { id: 1, name: 'Железный меч', icon: '⚔️', price: 50, category: 'weapons', description: 'Простое оружие для начинающих' },
            { id: 2, name: 'Стальной меч', icon: '🗡️', price: 150, category: 'weapons', description: 'Прочный клинок из стали' },
            { id: 3, name: 'Алмазный меч', icon: '💎⚔️', price: 500, category: 'weapons', description: 'Легендарное оружие' },
            { id: 4, name: 'Кожаная броня', icon: '🛡️', price: 75, category: 'armor', description: 'Базовая защита' },
            { id: 5, name: 'Железная броня', icon: '🛡️', price: 200, category: 'armor', description: 'Надежная защита' },
            { id: 6, name: 'Алмазная броня', icon: '💎🛡️', price: 600, category: 'armor', description: 'Непробиваемая защита' },
            { id: 7, name: 'Зелье здоровья', icon: '🧪', price: 20, category: 'consumables', description: 'Восстанавливает 50 HP' },
            { id: 8, name: 'Зелье силы', icon: '⚗️', price: 30, category: 'consumables', description: 'Увеличивает урон' },
            { id: 9, name: 'Магический свиток', icon: '📜', price: 100, category: 'consumables', description: 'Телепортация в город' },
            { id: 10, name: 'Волшебная палочка', icon: '🪄', price: 300, category: 'weapons', description: 'Магическое оружие' },
            { id: 11, name: 'Лук охотника', icon: '🏹', price: 120, category: 'weapons', description: 'Дальнобойное оружие' },
            { id: 12, name: 'Эликсир опыта', icon: '✨', price: 80, category: 'consumables', description: 'Даёт 100 опыта' }
        ];

        this.quests = [
            { id: 1, name: 'Первые шаги', description: 'Заработайте 100 монет', progress: 0, target: 100, reward: 50, completed: false },
            { id: 2, name: 'Коллекционер', description: 'Купите 5 предметов', progress: 0, target: 5, reward: 100, completed: false },
            { id: 3, name: 'Богатей', description: 'Накопите 500 монет', progress: 0, target: 500, reward: 200, completed: false },
            { id: 4, name: 'Охотник за алмазами', description: 'Соберите 10 алмазов', progress: 0, target: 10, reward: 150, completed: false },
            { id: 5, name: 'Мастер экономики', description: 'Потратьте 1000 монет', progress: 0, target: 1000, reward: 300, completed: false }
        ];

        this.leaderboard = this.generateLeaderboard();
        
        this.loadGame();
        this.init();
    }

    init() {
        this.updateUI();
        this.setupEventListeners();
        this.renderShop();
        this.renderInventory();
        this.renderQuests();
        this.renderRating();
        this.checkDailyBonus();
        this.startAutoSave();
    }

    setupEventListeners() {
        // Навигация
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
                
                btn.classList.add('active');
                const tab = btn.dataset.tab;
                document.getElementById(tab).classList.add('active');
                
                if (tab === 'shop') this.renderShop();
                if (tab === 'inventory') this.renderInventory();
                if (tab === 'quests') this.renderQuests();
                if (tab === 'rating') this.renderRating();
            });
        });

        // Категории магазина
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderShop(btn.dataset.category);
            });
        });

        // Рейтинг табы
        document.querySelectorAll('.rating-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.rating-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderRating(btn.dataset.rating);
            });
        });

        // Ежедневный бонус
        document.getElementById('claimBonus').addEventListener('click', () => {
            this.claimDailyBonus();
        });
    }

    updateUI() {
        document.getElementById('username').textContent = this.player.username;
        document.getElementById('level').textContent = this.player.level;
        document.getElementById('coins').textContent = this.player.coins;
        document.getElementById('gems').textContent = this.player.gems;
        document.getElementById('totalEarned').textContent = this.player.totalEarned + ' 🪙';
        document.getElementById('totalSpent').textContent = this.player.totalSpent + ' 🪙';
        document.getElementById('completedQuests').textContent = this.player.completedQuests;
        document.getElementById('referrals').textContent = this.player.referrals;
        document.getElementById('streak').textContent = this.player.streak;
    }

    earnCoins(amount) {
        this.player.coins += amount;
        this.player.totalEarned += amount;
        this.addExp(amount / 2);
        this.updateQuestProgress(1, this.player.totalEarned);
        this.updateQuestProgress(3, this.player.coins);
        this.updateUI();
        this.showNotification(`+${amount} 🪙`, 'success');
        this.saveGame();
    }

    earnGems(amount) {
        this.player.gems += amount;
        this.updateQuestProgress(4, this.player.gems);
        this.updateUI();
        this.showNotification(`+${amount} 💎`, 'success');
        this.saveGame();
    }

    addExp(amount) {
        this.player.exp += amount;
        
        while (this.player.exp >= this.player.expToLevel) {
            this.player.exp -= this.player.expToLevel;
            this.player.level++;
            this.player.expToLevel = Math.floor(this.player.expToLevel * 1.5);
            this.showNotification(`🎉 Новый уровень: ${this.player.level}!`, 'success');
        }
        
        this.updateUI();
    }

    renderShop(category = 'all') {
        const container = document.getElementById('shopItems');
        const items = category === 'all' ? this.shop : this.shop.filter(i => i.category === category);
        
        container.innerHTML = items.map(item => `
            <div class="shop-item">
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-description">${item.description}</div>
                <div class="item-price">
                    <span class="price">🪙 ${item.price}</span>
                    <button class="btn-buy" onclick="game.buyItem(${item.id})" 
                        ${this.player.coins < item.price ? 'disabled' : ''}>
                        Купить
                    </button>
                </div>
            </div>
        `).join('');
    }

    buyItem(itemId) {
        const item = this.shop.find(i => i.id === itemId);
        
        if (this.player.coins < item.price) {
            this.showNotification('Недостаточно монет!', 'error');
            return;
        }

        this.player.coins -= item.price;
        this.player.totalSpent += item.price;
        
        const inventoryItem = this.player.inventory.find(i => i.id === itemId);
        if (inventoryItem) {
            inventoryItem.count++;
        } else {
            this.player.inventory.push({ ...item, count: 1 });
        }

        this.updateQuestProgress(2, this.player.inventory.reduce((sum, i) => sum + i.count, 0));
        this.updateQuestProgress(5, this.player.totalSpent);
        
        this.addExp(item.price / 10);
        this.updateUI();
        this.renderShop(document.querySelector('.category-btn.active').dataset.category);
        this.showNotification(`Куплено: ${item.name}`, 'success');
        this.saveGame();
    }

    renderInventory() {
        const container = document.getElementById('inventoryGrid');
        
        if (this.player.inventory.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📦</div>
                    <p>Инвентарь пуст. Купите предметы в магазине!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.player.inventory.map(item => `
            <div class="inventory-item">
                <div class="item-count">x${item.count}</div>
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <button class="btn-use" onclick="game.useItem(${item.id})">
                    Использовать
                </button>
            </div>
        `).join('');
    }

    useItem(itemId) {
        const item = this.player.inventory.find(i => i.id === itemId);
        
        if (!item) return;

        let message = '';
        
        // Разные эффекты для разных типов предметов
        if (item.category === 'consumables') {
            if (item.name.includes('здоровья')) {
                message = '❤️ Здоровье восстановлено!';
            } else if (item.name.includes('силы')) {
                message = '💪 Сила увеличена!';
            } else if (item.name.includes('опыта')) {
                this.addExp(100);
                message = '✨ Получено 100 опыта!';
            } else {
                message = `Использовано: ${item.name}`;
            }
            
            item.count--;
            if (item.count <= 0) {
                this.player.inventory = this.player.inventory.filter(i => i.id !== itemId);
            }
        } else {
            message = `${item.name} экипировано!`;
        }
        
        this.renderInventory();
        this.showNotification(message, 'success');
        this.saveGame();
    }

    renderQuests() {
        const container = document.getElementById('questsList');
        
        container.innerHTML = this.quests.map(quest => {
            const progress = Math.min((quest.progress / quest.target) * 100, 100);
            const canClaim = quest.progress >= quest.target && !quest.completed;
            
            return `
                <div class="quest-item">
                    <div class="quest-info" style="flex: 1;">
                        <h3>${quest.name}</h3>
                        <div class="quest-description">${quest.description}</div>
                        <div class="quest-progress">
                            <div class="progress-bar" style="width: ${progress}%"></div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span>${quest.progress} / ${quest.target}</span>
                            <span class="quest-reward">Награда: ${quest.reward} 🪙</span>
                        </div>
                    </div>
                    <button class="btn-claim-quest" 
                        onclick="game.claimQuest(${quest.id})" 
                        ${!canClaim ? 'disabled' : ''}>
                        ${quest.completed ? '✓ Выполнено' : canClaim ? 'Получить' : 'В процессе'}
                    </button>
                </div>
            `;
        }).join('');
    }

    updateQuestProgress(questId, value) {
        const quest = this.quests.find(q => q.id === questId);
        if (quest && !quest.completed) {
            quest.progress = value;
            if (document.getElementById('quests').classList.contains('active')) {
                this.renderQuests();
            }
        }
    }

    claimQuest(questId) {
        const quest = this.quests.find(q => q.id === questId);
        
        if (!quest || quest.completed || quest.progress < quest.target) return;
        
        quest.completed = true;
        this.player.completedQuests++;
        this.earnCoins(quest.reward);
        this.addExp(quest.reward);
        this.renderQuests();
        this.updateUI();
        this.showNotification(`Задание выполнено! +${quest.reward} 🪙`, 'success');
        this.saveGame();
    }

    checkDailyBonus() {
        const now = Date.now();
        const lastBonus = this.player.lastBonus;
        const oneDayMs = 24 * 60 * 60 * 1000;
        
        if (!lastBonus || now - lastBonus >= oneDayMs) {
            document.getElementById('claimBonus').disabled = false;
            document.getElementById('timerText').textContent = '';
        } else {
            document.getElementById('claimBonus').disabled = true;
            this.updateBonusTimer();
            setInterval(() => this.updateBonusTimer(), 1000);
        }
    }

    updateBonusTimer() {
        const now = Date.now();
        const lastBonus = this.player.lastBonus;
        const oneDayMs = 24 * 60 * 60 * 1000;
        const remaining = oneDayMs - (now - lastBonus);
        
        if (remaining <= 0) {
            document.getElementById('claimBonus').disabled = false;
            document.getElementById('timerText').textContent = '';
            return;
        }
        
        const hours = Math.floor(remaining / (60 * 60 * 1000));
        const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
        const seconds = Math.floor((remaining % (60 * 1000)) / 1000);
        
        document.getElementById('timerText').textContent = 
            `Следующий бонус через: ${hours}ч ${minutes}м ${seconds}с`;
    }

    claimDailyBonus() {
        const now = Date.now();
        this.player.lastBonus = now;
        this.player.streak++;
        
        const bonus = 50 + (this.player.streak * 10);
        this.earnCoins(bonus);
        this.earnGems(1);
        
        this.showNotification(`Получено: ${bonus} 🪙 и 1 💎`, 'success');
        this.checkDailyBonus();
        this.saveGame();
    }

    generateLeaderboard() {
        const names = ['Максим', 'Артём', 'Никита', 'Егор', 'Иван', 'Алексей', 'Дмитрий', 'Андрей', 'Михаил', 'Александр'];
        return names.map((name, i) => ({
            username: name + Math.floor(Math.random() * 99),
            coins: 5000 - (i * 400) - Math.floor(Math.random() * 200),
            level: 20 - i - Math.floor(Math.random() * 3),
            avatar: '👤'
        }));
    }

    renderRating(type = 'coins') {
        const container = document.getElementById('ratingList');
        
        // Добавляем игрока в рейтинг
        const fullLeaderboard = [...this.leaderboard, {
            username: this.player.username,
            coins: this.player.coins,
            level: this.player.level,
            avatar: '👤',
            isPlayer: true
        }];
        
        // Сортируем
        fullLeaderboard.sort((a, b) => {
            if (type === 'coins') return b.coins - a.coins;
            return b.level - a.level;
        });
        
        container.innerHTML = fullLeaderboard.slice(0, 15).map((player, index) => {
            const position = index + 1;
            const topClass = position === 1 ? 'top-1' : position === 2 ? 'top-2' : position === 3 ? 'top-3' : '';
            const positionClass = topClass ? `top-${position}` : '';
            
            return `
                <div class="rating-item ${topClass}" style="${player.isPlayer ? 'border-color: var(--primary); background: rgba(108, 92, 231, 0.1);' : ''}">
                    <div class="rating-position ${positionClass}">
                        ${position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : position}
                    </div>
                    <div class="rating-avatar">${player.avatar}</div>
                    <div class="rating-info">
                        <div class="rating-name">
                            ${player.username} ${player.isPlayer ? '(Вы)' : ''}
                        </div>
                        <div class="rating-stats">
                            Уровень ${player.level}
                        </div>
                    </div>
                    <div class="rating-value">
                        ${type === 'coins' ? player.coins + ' 🪙' : 'Lvl ' + player.level}
                    </div>
                </div>
            `;
        }).join('');
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    saveGame() {
        localStorage.setItem('gameData', JSON.stringify(this.player));
    }

    loadGame() {
        const saved = localStorage.getItem('gameData');
        if (saved) {
            const data = JSON.parse(saved);
            this.player = { ...this.player, ...data };
            
            // Восстанавливаем прогресс заданий
            this.updateQuestProgress(1, this.player.totalEarned);
            this.updateQuestProgress(2, this.player.inventory.reduce((sum, i) => sum + i.count, 0));
            this.updateQuestProgress(3, this.player.coins);
            this.updateQuestProgress(4, this.player.gems);
            this.updateQuestProgress(5, this.player.totalSpent);
        }
    }

    startAutoSave() {
        setInterval(() => this.saveGame(), 10000); // Автосохранение каждые 10 секунд
    }
}

// Инициализация игры
const game = new Game();
