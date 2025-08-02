// Formata número como R$ 0,00
function formatarMoeda(valor) {
  const num = parseFloat(valor) || 0;
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Gera os dias do mês
function gerarTabela() {
  const mesAno = document.getElementById("mesAno").value;
  const [ano, mes] = mesAno.split("-").map(Number);
  const diasNoMes = new Date(ano, mes, 0).getDate();
  const tbody = document.getElementById("tabelaCaixa").querySelector("tbody");
  tbody.innerHTML = "";

  const dados = JSON.parse(localStorage.getItem("caixaMensal") || "{}");
  const chave = `${ano}-${mes}`;
  const dadosMes = dados[chave] || {};

  for (let dia = 1; dia <= diasNoMes; dia++) {
    const data = `${ano}-${mes.toString().padStart(2, "0")}-${dia
      .toString()
      .padStart(2, "0")}`;
    const dadosDia = dadosMes[data] || {
      dinheiro: 0,
      pix: 0,
      cartoes: 0,
      vales: 0,
      produto: 0,
      sistema: 0,
    };

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${dia}</td>
      <td><input type="number" step="0.01" value="${dadosDia.dinheiro}" data-dia="${data}" data-campo="dinheiro" class="valor"></td>
      <td><input type="number" step="0.01" value="${dadosDia.pix}" data-dia="${data}" data-campo="pix" class="valor"></td>
      <td><input type="number" step="0.01" value="${dadosDia.cartoes}" data-dia="${data}" data-campo="cartoes" class="valor"></td>
      <td><input type="number" step="0.01" value="${dadosDia.vales}" data-dia="${data}" data-campo="vales" class="valor"></td>
      <td><input type="number" step="0.01" value="${dadosDia.produto}" data-dia="${data}" data-campo="produto" class="valor"></td>
      <td><input type="number" step="0.01" value="${dadosDia.sistema}" data-dia="${data}" data-campo="sistema" class="valor"></td>
      <td>R$<span class="saldo">0,00</span></td>
    `;
    tbody.appendChild(tr);
  }

  // Adiciona eventos de cálculo
  document.querySelectorAll(".valor").forEach((input) => {
    input.addEventListener("input", calcularLinha);
    input.addEventListener("focus", function () {
      this.select();
    });
  });

  calcularTotais();
}

// Calcula o saldo diário
function calcularLinha() {
  const tr = this.closest("tr");
  const inputs = tr.querySelectorAll(".valor");
  const [dinheiro, pix, cartoes, vales, produto, sistema] = Array.from(
    inputs
  ).map((i) => parseFloat(i.value) || 0);
  const saldo = (dinheiro + pix + cartoes + vales - produto - sistema).toFixed(
    2
  );
  tr.querySelector(".saldo").textContent = parseFloat(saldo).toFixed(2);
  calcularTotais();
}

// Calcula o saldo final do mês
function calcularTotais() {
  const linhas = document.querySelectorAll("#tabelaCaixa tbody tr");
  let totalEntradas = 0;
  let totalSaidas = 0;

  linhas.forEach((tr) => {
    const inputs = tr.querySelectorAll(".valor");
    const [dinheiro, pix, cartoes, vales, produto, sistema] = Array.from(
      inputs
    ).map((i) => parseFloat(i.value) || 0);
    totalEntradas += dinheiro + pix + cartoes + vales;
    totalSaidas += produto + sistema;
  });

  const saldoFinal = totalEntradas - totalSaidas;
  const saldoElement = document.getElementById("saldoFinal");

  saldoElement.textContent = formatarMoeda(saldoFinal).replace("R$", "").trim();

  if (saldoFinal > 0) {
    saldoElement.style.color = "#67d752";
    document.getElementById("status").textContent = "Positivo";
    document.getElementById("status").style.color = "#67d752";
  } else if (saldoFinal < 0) {
    saldoElement.style.color = "#f44336";
    document.getElementById("status").textContent = "Negativo";
    document.getElementById("status").style.color = "#f44336";
  } else {
    saldoElement.style.color = "#fff";
    document.getElementById("status").textContent = "Em dia";
    document.getElementById("status").style.color = "#ffeb3b";
  }
}

// Salva os dados no localStorage
function exportarJSON() {
  const mesAno = document.getElementById("mesAno").value;
  const [ano, mes] = mesAno.split("-").map(Number);
  const chave = `${ano}-${mes}`;

  const dados = JSON.parse(localStorage.getItem("caixaMensal") || "{}");
  dados[chave] = {};

  document.querySelectorAll("#tabelaCaixa tbody tr").forEach((tr) => {
    const dia = tr.querySelector("input").dataset.dia;
    const inputs = tr.querySelectorAll(".valor");
    const [dinheiro, pix, cartoes, vales, produto, sistema] = Array.from(
      inputs
    ).map((i) => parseFloat(i.value) || 0);
    dados[chave][dia] = { dinheiro, pix, cartoes, vales, produto, sistema };
  });

  localStorage.setItem("caixaMensal", JSON.stringify(dados));
  alert("Dados salvos com sucesso!");
}

// Carrega os dados salvos
function carregarDados() {
  gerarTabela();
}

// Inicializa ao carregar
window.onload = () => {
  const mesAtual = new Date().toISOString().slice(0, 7);
  document.getElementById("mesAno").value = mesAtual;
  gerarTabela();
};
