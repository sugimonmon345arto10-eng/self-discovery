// ===================================
// Self Discovery - メインアプリケーション
// ===================================

class SelfDiscoveryApp {
    constructor() {
        // 状態管理
        this.currentQuestion = 0;
        this.scores = {
            empathizer: 0,
            explorer: 0,
            creator: 0,
            achiever: 0,
            harmonizer: 0,
            thinker: 0
        };

        // DOM要素
        this.screens = {
            start: document.getElementById('start-screen'),
            quiz: document.getElementById('quiz-screen'),
            loading: document.getElementById('loading-screen'),
            result: document.getElementById('result-screen')
        };

        // イベントリスナーの設定
        this.initEventListeners();
    }

    // 初期化
    initEventListeners() {
        // スタートボタン
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.startQuiz());
        }

        // やり直しボタン
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => this.resetQuiz());
        }
    }

    // 画面切り替え
    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            if (screen) screen.classList.remove('active');
        });
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
        }
    }

    // クイズ開始
    startQuiz() {
        this.currentQuestion = 0;
        this.resetScores();
        this.showScreen('quiz');
        this.renderQuestion();
    }

    // スコアリセット
    resetScores() {
        Object.keys(this.scores).forEach(key => {
            this.scores[key] = 0;
        });
    }

    // 質問のレンダリング
    renderQuestion() {
        const question = questions[this.currentQuestion];
        const container = document.getElementById('question-container');

        // プログレス更新
        this.updateProgress();

        // 質問カードのHTML生成
        container.innerHTML = `
      <div class="question-card">
        <div class="question-number">質問 ${this.currentQuestion + 1} / ${questions.length}</div>
        <h2 class="question-text">${question.text}</h2>
        <div class="options">
          ${question.options.map((option, index) => `
            <button class="option" data-index="${index}">
              <span class="option-text">${option.text}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

        // 選択肢のイベントリスナー
        const options = container.querySelectorAll('.option');
        options.forEach(option => {
            option.addEventListener('click', (e) => this.selectOption(e));
        });
    }

    // プログレスバー更新
    updateProgress() {
        const progress = ((this.currentQuestion) / questions.length) * 100;
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');

        if (progressFill) progressFill.style.width = `${progress}%`;
        if (progressText) progressText.textContent = `${this.currentQuestion + 1} / ${questions.length}`;
    }

    // 選択肢を選んだとき
    selectOption(e) {
        const optionElement = e.currentTarget;
        const index = parseInt(optionElement.dataset.index);
        const question = questions[this.currentQuestion];
        const selectedOption = question.options[index];

        // 選択状態を表示
        document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
        optionElement.classList.add('selected');

        // スコア加算
        Object.entries(selectedOption.scores).forEach(([type, score]) => {
            this.scores[type] += score;
        });

        // 少し待ってから次へ
        setTimeout(() => {
            this.nextQuestion();
        }, 400);
    }

    // 次の質問へ
    nextQuestion() {
        this.currentQuestion++;

        if (this.currentQuestion >= questions.length) {
            this.showLoading();
        } else {
            this.renderQuestion();
        }
    }

    // ローディング表示
    showLoading() {
        this.showScreen('loading');

        // 2秒後に結果表示（診断中の演出）
        setTimeout(() => {
            this.showResult();
        }, 2000);
    }

    // 結果表示
    showResult() {
        // 最も高いスコアのタイプを取得
        const resultType = this.getResultType();
        const typeData = strengthTypes[resultType];

        // 結果画面への反映
        this.renderResult(typeData);
        this.showScreen('result');
    }

    // 結果タイプの判定
    getResultType() {
        let maxScore = 0;
        let resultType = 'empathizer';

        Object.entries(this.scores).forEach(([type, score]) => {
            if (score > maxScore) {
                maxScore = score;
                resultType = type;
            }
        });

        return resultType;
    }

    // 結果のレンダリング
    renderResult(typeData) {
        // ヘッダー部分（画像）
        const resultImage = document.getElementById('result-image');
        if (resultImage && typeData.image) {
            resultImage.src = typeData.image;
            resultImage.alt = typeData.name;
        }
        document.getElementById('result-type-name').textContent = typeData.name;
        document.getElementById('result-type-title').textContent = typeData.title;

        // タイプカラーの適用
        document.getElementById('result-type-name').style.background =
            `linear-gradient(135deg, ${typeData.color}, var(--accent-end))`;
        document.getElementById('result-type-name').style.webkitBackgroundClip = 'text';
        document.getElementById('result-type-name').style.webkitTextFillColor = 'transparent';

        // 説明
        document.getElementById('result-description').textContent = typeData.description;

        // 強みリスト
        const strengthsList = document.getElementById('strengths-list');
        strengthsList.innerHTML = typeData.strengths.map(strength =>
            `<li>${strength}</li>`
        ).join('');

        // 弱みリスト
        const weaknessesList = document.getElementById('weaknesses-list');
        weaknessesList.innerHTML = typeData.weaknesses.map(weakness =>
            `<li>${weakness}</li>`
        ).join('');

        // アドバイス
        document.getElementById('advice-text').textContent = typeData.advice;

        // 生き方へのアドバイス
        const lifeAdviceList = document.getElementById('life-advice-list');
        lifeAdviceList.innerHTML = typeData.lifeAdvice.map(advice =>
            `<li>${advice}</li>`
        ).join('');
    }

    // クイズをやり直し
    resetQuiz() {
        this.currentQuestion = 0;
        this.resetScores();
        this.showScreen('start');
    }
}

// アプリ起動
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SelfDiscoveryApp();

    // モーダル制御
    initModals();
});

// ===================================
// モーダル制御
// ===================================

function initModals() {
    const termsBtn = document.getElementById('terms-btn');
    const privacyBtn = document.getElementById('privacy-btn');
    const termsModal = document.getElementById('terms-modal');
    const privacyModal = document.getElementById('privacy-modal');

    // モーダルを開く
    if (termsBtn && termsModal) {
        termsBtn.addEventListener('click', () => openModal(termsModal));
    }
    if (privacyBtn && privacyModal) {
        privacyBtn.addEventListener('click', () => openModal(privacyModal));
    }

    // 全てのモーダルに閉じる機能を設定
    document.querySelectorAll('.modal').forEach(modal => {
        // ×ボタンで閉じる
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => closeModal(modal));
        }

        // オーバーレイクリックで閉じる
        const overlay = modal.querySelector('.modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => closeModal(modal));
        }
    });

    // Escapeキーで閉じる
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                closeModal(modal);
            });
        }
    });
}

function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // 背景スクロール禁止
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // 背景スクロール復活
}
