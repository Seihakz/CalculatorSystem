// ========== Utility Functions ==========
const Utils = {
    formatCurrency: (n) => {
        return '$' + Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    formatPercent: (n) => {
        return n.toFixed(2) + '%';
    },

    animateNumber: (el, from, to, isCurrency = false, isPercent = false) => {
        const duration = 400;
        const startTime = performance.now();
        const diff = to - from;

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = from + (diff * easeOut);

            if (isCurrency) {
                el.textContent = Utils.formatCurrency(current);
            } else if (isPercent) {
                el.textContent = Utils.formatPercent(current);
            } else {
                el.textContent = current.toFixed(2);
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        requestAnimationFrame(update);
    },

    debounce: (func, wait) => {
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
};

// ========== Tab Manager ==========
const TabManager = {
    init() {
        const tabs = document.querySelectorAll('.tab-btn');
        const contents = document.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.dataset.tab;

                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));

                tab.classList.add('active');
                document.getElementById(`${targetTab}-tab`).classList.add('active');
            });
        });
    }
};

// ========== Product Calculator ==========
const ProductCalc = {
    previousValues: {},

    init() {
        const inputs = document.querySelectorAll('#product-tab input');
        inputs.forEach(input => {
            input.addEventListener('input', Utils.debounce(() => this.calculate(), 150));
        });
        this.calculate();
    },

    calculate() {
        const costPrice = parseFloat(document.getElementById('cost-price').value) || 0;
        const sellingPrice = parseFloat(document.getElementById('selling-price').value) || 0;
        const quantity = parseInt(document.getElementById('quantity').value) || 1;
        const discount = parseFloat(document.getElementById('discount').value) || 0;
        const tax = parseFloat(document.getElementById('tax').value) || 0;

        const subtotal = sellingPrice * quantity;
        const discountAmount = subtotal * (discount / 100);
        const taxableAmount = subtotal - discountAmount;
        const taxAmount = taxableAmount * (tax / 100);
        const totalRevenue = taxableAmount + taxAmount;
        const totalCost = costPrice * quantity;
        const grossProfit = totalRevenue - totalCost;
        const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

        this.animateResult('subtotal', subtotal, this.previousValues.subtotal || 0, true);
        this.animateResult('discount-amount', discountAmount, this.previousValues.discountAmount || 0, true);
        this.animateResult('tax-amount', taxAmount, this.previousValues.taxAmount || 0, true);
        this.animateResult('total-revenue', totalRevenue, this.previousValues.totalRevenue || 0, true);
        this.animateResult('total-cost', totalCost, this.previousValues.totalCost || 0, true);
        this.animateResult('gross-profit', grossProfit, this.previousValues.grossProfit || 0, true);
        this.animateResult('profit-margin', profitMargin, this.previousValues.profitMargin || 0, false, true);

        // Update profit badge
        const badge = document.getElementById('profit-badge');
        if (grossProfit >= 0) {
            badge.textContent = 'PROFIT';
            badge.className = 'profit-badge profit';
        } else {
            badge.textContent = 'LOSS';
            badge.className = 'profit-badge loss';
        }

        // Update margin color
        const marginEl = document.getElementById('profit-margin');
        marginEl.className = 'result-item-value' + (profitMargin >= 0 ? ' positive' : ' negative');

        this.previousValues = { subtotal, discountAmount, taxAmount, totalRevenue, totalCost, grossProfit, profitMargin };
    },

    animateResult(id, newValue, oldValue, isCurrency, isPercent) {
        if (newValue !== oldValue) {
            const el = document.getElementById(id);
            Utils.animateNumber(el, oldValue, newValue, isCurrency, isPercent);
        }
    }
};

// ========== Employee Calculator ==========
const EmployeeCalc = {
    previousValues: {},
    isAnnual: false,

    init() {
        const inputs = document.querySelectorAll('#employee-tab input, #employee-tab select');
        inputs.forEach(input => {
            input.addEventListener('input', Utils.debounce(() => this.calculate(), 150));
        });

        document.getElementById('annual-toggle').addEventListener('change', (e) => {
            this.isAnnual = e.target.checked;
            this.calculate();
        });

        this.calculate();
    },

    calculate() {
        const basicSalary = parseFloat(document.getElementById('basic-salary').value) || 0;
        const hoursPerDay = parseFloat(document.getElementById('hours-per-day').value) || 8;
        const daysPerMonth = parseFloat(document.getElementById('days-per-month').value) || 22;
        const overtimeHours = parseFloat(document.getElementById('overtime-hours').value) || 0;
        const otRate = parseFloat(document.getElementById('ot-rate').value) || 1.5;
        const bonus = parseFloat(document.getElementById('bonus').value) || 0;
        const taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
        const insuranceRate = parseFloat(document.getElementById('insurance-rate').value) || 0;

        const multiplier = this.isAnnual ? 12 : 1;

        const hourlyRate = hoursPerDay > 0 && daysPerMonth > 0 ? basicSalary / (hoursPerDay * daysPerMonth) : 0;
        const overtimePay = hourlyRate * overtimeHours * otRate;
        const grossSalary = basicSalary + overtimePay + bonus;
        const taxDeduction = grossSalary * (taxRate / 100);
        const insuranceDeduction = grossSalary * (insuranceRate / 100);
        const netSalary = grossSalary - taxDeduction - insuranceDeduction;

        this.animateValue('hourly-rate', hourlyRate, this.previousValues.hourlyRate || 0, true);
        this.animateValue('overtime-pay', overtimePay * multiplier, this.previousValues.overtimePay || 0, true);
        this.animateValue('bonus-display', bonus * multiplier, this.previousValues.bonusDisplay || 0, true);
        this.animateValue('gross-salary', grossSalary * multiplier, this.previousValues.grossSalary || 0, true);
        this.animateValue('tax-deduction', taxDeduction * multiplier, this.previousValues.taxDeduction || 0, true);
        this.animateValue('insurance-deduction', insuranceDeduction * multiplier, this.previousValues.insuranceDeduction || 0, true);
        this.animateValue('net-salary', netSalary * multiplier, this.previousValues.netSalary || 0, true);

        this.previousValues = {
            hourlyRate,
            overtimePay,
            bonusDisplay: bonus,
            grossSalary,
            taxDeduction,
            insuranceDeduction,
            netSalary
        };
    },

    animateValue(id, newValue, oldValue, isCurrency) {
        if (Math.abs(newValue - oldValue) > 0.01) {
            const el = document.getElementById(id);
            Utils.animateNumber(el, oldValue, newValue, isCurrency);
        }
    }
};

// ========== Grade Calculator ==========
const GradeCalc = {
    subjects: [],
    gradeScale: [
        { min: 90, max: 100, letter: 'A', points: 4.0 },
        { min: 80, max: 89, letter: 'B', points: 3.0 },
        { min: 70, max: 79, letter: 'C', points: 2.0 },
        { min: 60, max: 69, letter: 'D', points: 1.0 },
        { min: 0, max: 59, letter: 'F', points: 0.0 }
    ],
    previousGPA: 0,

    init() {
        this.addSubjectRow();
        this.addSubjectRow();
        this.addSubjectRow();

        document.getElementById('add-subject').addEventListener('click', () => this.addSubjectRow());
        this.calculate();
    },

    addSubjectRow() {
        const container = document.getElementById('grade-rows');
        const rowId = 'subject-' + Date.now();

        const row = document.createElement('div');
        row.className = 'grade-row';
        row.id = rowId;
        row.innerHTML = `
            <input type="text" placeholder="Subject Name" class="subject-name">
            <input type="number" placeholder="Score" min="0" max="100" class="subject-score">
            <input type="number" placeholder="Credits" min="1" max="10" value="3" class="subject-credits">
            <div class="grade-display">
                <span class="grade-letter F" data-grade="">--</span>
                <span class="grade-points">0.0</span>
            </div>
            <button class="btn-icon" onclick="GradeCalc.removeSubjectRow('${rowId}')">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                </svg>
            </button>
        `;

        container.appendChild(row);

        const inputs = row.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('input', Utils.debounce(() => this.calculate(), 150));
        });
    },

    removeSubjectRow(rowId) {
        const row = document.getElementById(rowId);
        if (row && document.querySelectorAll('.grade-row').length > 1) {
            row.remove();
            this.calculate();
        }
    },

    getGrade(score) {
        for (const grade of this.gradeScale) {
            if (score >= grade.min && score <= grade.max) {
                return grade;
            }
        }
        return this.gradeScale[this.gradeScale.length - 1];
    },

    calculate() {
        const rows = document.querySelectorAll('.grade-row');
        const subjects = [];
        let totalCredits = 0;
        let totalWeightedPoints = 0;
        let highestScore = -1;
        let lowestScore = 101;

        rows.forEach(row => {
            const name = row.querySelector('.subject-name').value || 'Subject';
            const score = parseFloat(row.querySelector('.subject-score').value) || 0;
            const credits = parseFloat(row.querySelector('.subject-credits').value) || 1;

            const grade = this.getGrade(score);
            const weightedPoints = grade.points * credits;

            totalCredits += credits;
            totalWeightedPoints += weightedPoints;
            highestScore = Math.max(highestScore, score);
            lowestScore = Math.min(lowestScore, score);

            // Update row display
            const letterEl = row.querySelector('.grade-letter');
            const pointsEl = row.querySelector('.grade-points');

            letterEl.className = 'grade-letter ' + grade.letter;
            letterEl.textContent = score > 0 ? grade.letter : '--';
            letterEl.dataset.grade = grade.letter;
            pointsEl.textContent = score > 0 ? grade.points.toFixed(1) : '0.0';

            subjects.push({ name, score, credits, grade, weightedPoints });
        });

        const gpa = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;

        // Animate GPA
        const gpaEl = document.getElementById('gpa-value');
        if (gpa !== this.previousGPA) {
            Utils.animateNumber(gpaEl, this.previousGPA, gpa);
            this.previousGPA = gpa;
        }

        // Update other stats
        document.getElementById('total-credits').textContent = totalCredits;
        document.getElementById('highest-score').textContent = highestScore >= 0 ? highestScore : '--';
        document.getElementById('lowest-score').textContent = lowestScore <= 100 ? lowestScore : '--';
    }
};

// ========== Initialize ==========
document.addEventListener('DOMContentLoaded', () => {
    TabManager.init();
    ProductCalc.init();
    EmployeeCalc.init();
    GradeCalc.init();
});
