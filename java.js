// array que guarda os habitos
var habitos = []

// dias da semana
var diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"]

// pega a data de hoje no formato YYYY-MM-DD
function pegarHoje() {
  var data = new Date()
  return data.toISOString().split("T")[0]
}

// salva os habitos no navegador para nao perder ao recarregar
function salvar() {
  localStorage.setItem("habitos", JSON.stringify(habitos))
}

// carrega os habitos que foram salvos anteriormente
function carregar() {
  var salvo = localStorage.getItem("habitos")
  if (salvo != null) {
    habitos = JSON.parse(salvo)
  }
}

// atualiza tudo que aparece na tela
function atualizarTela() {
  var lista = document.getElementById("lista-habitos")
  var tabela = document.getElementById("tabela-body")
  var msgVazio = document.getElementById("msg-vazio")
  var hoje = pegarHoje()

  lista.innerHTML = ""
  tabela.innerHTML = ""

  if (habitos.length == 0) {
    msgVazio.style.display = "block"
    tabela.innerHTML = "<tr><td colspan='4' class='text-center'>Nenhum habito.</td></tr>"
    mostrarSemanal()
    return
  }

  msgVazio.style.display = "none"

  for (var i = 0; i < habitos.length; i++) {
    var h = habitos[i]
    var feito = h.historico[hoje] == true

    // cria o item da lista
    var li = document.createElement("li")
    li.className = "list-group-item d-flex align-items-center gap-2"
    li.innerHTML =
      "<input type='checkbox' id='chk-" + i + "' " + (feito ? "checked" : "") + ">" +
      "<label for='chk-" + i + "'>" + h.nome + "</label>" +
      "<span class='badge bg-secondary ms-auto'>" + h.categoria + "</span>"

    li.querySelector("input").addEventListener("change", function() {
      var indice = this.id.replace("chk-", "")
      habitos[indice].historico[pegarHoje()] = this.checked
      salvar()
      atualizarTela()
    })

    lista.appendChild(li)

    // cria a linha da tabela
    var tr = document.createElement("tr")
    tr.innerHTML =
      "<td>" + h.nome + "</td>" +
      "<td>" + h.categoria + "</td>" +
      "<td>" + calcularStreak(h) + " dias</td>" +
      "<td><button class='btn btn-danger btn-sm' onclick='remover(" + i + ")'>Remover</button></td>"

    tabela.appendChild(tr)
  }

  // atualiza a barra de progresso
  var feitos = 0
  for (var i = 0; i < habitos.length; i++) {
    if (habitos[i].historico[hoje] == true) {
      feitos++
    }
  }

  var pct = 0
  if (habitos.length > 0) {
    pct = Math.round((feitos / habitos.length) * 100)
  }

  document.getElementById("barra").style.width = pct + "%"
  document.getElementById("barra").innerText = pct + "%"
  document.getElementById("badge-ok").innerText = feitos + " feitos"
  document.getElementById("badge-total").innerText = habitos.length + " total"

  // chama o progresso semanal no final
  mostrarSemanal()
}

// calcula quantos dias seguidos o habito foi feito
function calcularStreak(habito) {
  var streak = 0
  var hoje = new Date()

  for (var i = 0; i < 365; i++) {
    var dia = new Date(hoje)
    dia.setDate(hoje.getDate() - i)
    var chave = dia.toISOString().split("T")[0]

    if (habito.historico[chave] == true) {
      streak = streak + 1
    } else {
      break
    }
  }

  return streak
}

// mostra a grade de checkboxes por dia da semana
function mostrarSemanal() {
  var accordion = document.getElementById("accordion-semanal")
  accordion.innerHTML = ""

  if (habitos.length == 0) {
    accordion.innerHTML = "<p class='text-muted'>Nenhum habito cadastrado.</p>"
    return
  }

  var hoje = new Date()

  for (var i = 0; i < habitos.length; i++) {
    var h = habitos[i]

    // monta as caixinhas dos ultimos 7 dias
    var caixas = ""
    for (var d = 6; d >= 0; d--) {
      var dia = new Date(hoje)
      dia.setDate(hoje.getDate() - d)
      var chave = dia.toISOString().split("T")[0]
      var nomeDia = diasSemana[dia.getDay()]
      var feito = h.historico[chave] == true

      caixas +=
        "<div style='display:inline-block;text-align:center;margin:4px'>" +
          "<input type='checkbox' " + (feito ? "checked" : "") + " disabled><br>" +
          "<small>" + nomeDia + "</small>" +
        "</div>"
    }

    // monta o accordion de cada habito
    var item = document.createElement("div")
    item.className = "accordion-item"
    item.innerHTML =
      "<h2 class='accordion-header'>" +
        "<button class='accordion-button " + (i != 0 ? "collapsed" : "") + "' type='button' " +
          "data-bs-toggle='collapse' data-bs-target='#col-" + i + "'>" +
          h.nome +
        "</button>" +
      "</h2>" +
      "<div id='col-" + i + "' class='accordion-collapse collapse " + (i == 0 ? "show" : "") + "' data-bs-parent='#accordion-semanal'>" +
        "<div class='accordion-body'>Ultimos 7 dias:<br><br>" + caixas + "</div>" +
      "</div>"

    accordion.appendChild(item)
  }
}

// remove um habito da lista
function remover(indice) {
  habitos.splice(indice, 1)
  salvar()
  atualizarTela()
}

// quando a pagina carrega
window.onload = function() {

  // mostra a data de hoje no header
  var hoje = new Date()
  document.getElementById("data-hoje").innerText = hoje.toLocaleDateString("pt-BR")

  carregar()
  atualizarTela()

  // evento do formulario
  document.getElementById("meu-form").addEventListener("submit", function(e) {
    e.preventDefault()

    var nome = document.getElementById("adicionar").value
    var categoria = document.getElementById("categoria").value

    if (nome == "") {
      alert("Escreva o nome do habito!")
      return
    }
    if (categoria == "") {
      alert("Selecione uma categoria!")
      return
    }

    habitos.push({
      nome: nome,
      categoria: categoria,
      historico: {}
    })

    salvar()
    atualizarTela()

    document.getElementById("adicionar").value = ""
    document.getElementById("categoria").value = ""
  })

  // evento do botao de remover
  document.getElementById("btn-excluir").addEventListener("click", function() {
    remover(idExcluir)
  })

}