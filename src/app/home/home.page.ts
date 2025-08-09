import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage {
  expression: string = '0';
  result: string = '';

  append(value: string) {
    const lastChar = this.expression.slice(-1);
    const operators = ['+', '-', '*', '÷', '×', '/'];

    // Kalau angka pertama masih "0" → ganti dengan angka baru atau tanda kurung
    if (this.expression === '0' && ( !isNaN(Number(value)) || value === '(' || value === ')' ) && value !== '.') {
      this.expression = value;
    }
    // Mencegah dua operator berturut-turut
    else if (operators.includes(lastChar) && operators.includes(value)) {
      this.expression = this.expression.slice(0, -1) + value;
    }
    else {
      this.expression += value;
    }
    this.calculateInstant();
  }

  clear() {
    this.expression = '0';
    this.result = '';
  }

  backspace() {
    if (this.expression.length > 1) {
      this.expression = this.expression.slice(0, -1);
    } else {
      this.expression = '0';
    }
    this.calculateInstant();
  }

  appendPercent() {
    const lastChar = this.expression.slice(-1);
    const operators = ['+', '-', '*', '÷', '×', '/'];

    // Cegah % di awal atau langsung setelah operator
    if (this.expression === '0' || operators.includes(lastChar) || lastChar === '%') {
      return;
    }

    this.expression += '%';
    this.calculateInstant();
  }

  private parsePercentSmart(exp: string): string {
    // Ubah "angka operator angka%" jadi kalkulasi relatif
    return exp.replace(/(\d+(\.\d+)?)([+\-*/])(\d+(\.\d+)?)%/g, (_, num1, _d1, operator, num2) => {
      const n1 = parseFloat(num1);
      const n2 = parseFloat(num2);
      let value: number;

      switch (operator) {
        case '+': value = n1 + (n1 * n2 / 100); break;
        case '-': value = n1 - (n1 * n2 / 100); break;
        case '*': value = n1 * (n2 / 100); break;
        case '/': value = n1 / (n2 / 100); break;
        default: value = n1;
      }
      return value.toString();
    });
  }

  calculateInstant() {
    try {
      let sanitized = this.expression
        .replace(/÷/g, '/')
        .replace(/×/g, '*');

      sanitized = this.parsePercentSmart(sanitized);

      // Jangan evaluasi kalau terakhir masih operator
      if (/[\+\-\*\/]$/.test(sanitized)) {
        this.result = '';
        return;
      }

      const evalResult = eval(sanitized);
      this.result = this.formatResult(evalResult);
    } catch {
      this.result = '';
    }
  }

  calculate() {
    try {
      let sanitized = this.expression
        .replace(/÷/g, '/')
        .replace(/×/g, '*');

      sanitized = this.parsePercentSmart(sanitized);

      const evalResult = eval(sanitized);
      this.result = this.formatResult(evalResult);
      this.expression = this.result;
    } catch {
      this.result = 'Error';
    }
  }

  private formatResult(value: number): string {
    // Kalau hasil bulat, tampilkan tanpa desimal
    if (Number.isInteger(value)) {
      return value.toString();
    }
    return parseFloat(value.toFixed(6)).toString();
  }
}