const CONFIG = {

  nomeDaEscola: "Mural da Escola",

  subtitulo: "Avisos, eventos e recados",

  rodape: "Feito na oficina Fabrica de Software - UNG",

  // Categorias dos avisos do mural.
  categorias: [
    "Evento",
    "Prova",
    "Aviso geral",
    "Esporte"
  ],

  // Materias da escola, usadas nos simulados.
  materias: [
    "Portugues",
    "Matematica",
    "Historia",
    "Geografia",
    "Biologia",
    "Fisica",
    "Quimica",
    "Ingles",
    "Filosofia",
    "Sociologia",
    "Artes",
    "Educacao Fisica"
  ],

  // Quantas perguntas tem cada simulado.
  perguntasPorSimulado: 10

};

/* ===================== FIM DA ZONA 2 ===================== */


// ============================================================
//  DAQUI PARA BAIXO E O MOTOR DO SITE.
// ============================================================

const LETRAS = ["A", "B", "C", "D"];

let avisos = [];
let simulados = [];

let estado = {
  aba: "mural",
  subAba: "estudar",
  filtroAviso: "Todos",
  filtroMateria: "Todas",
  simuladoAberto: null,
  respostas: {},
  corrigido: false,
  confirmando: null
};

let rascunho = [];


// ---- Guardar e recuperar ------------------------------------

function salvar() {
  try {
    localStorage.setItem("escola_avisos", JSON.stringify(avisos));
    localStorage.setItem("escola_simulados", JSON.stringify(simulados));
  } catch (e) {
    // Se o navegador nao deixar guardar, o site continua
    // funcionando ate a pagina ser fechada.
  }
}

function carregar() {
  try {
    const a = localStorage.getItem("escola_avisos");
    const s = localStorage.getItem("escola_simulados");
    if (a) { avisos = JSON.parse(a) || []; }
    if (s) { simulados = JSON.parse(s) || []; }
  } catch (e) {
    avisos = [];
    simulados = [];
  }
}


// ---- Ajudantes ----------------------------------------------

function escapar(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hojeISO() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mes + "-" + dia;
}

function formatarData(iso) {
  if (!iso) { return ""; }
  const p = String(iso).split("-");
  if (p.length !== 3) { return iso; }
  return p[2] + "/" + p[1] + "/" + p[0];
}

function recado(id, texto, ok) {
  const el = document.getElementById(id);
  if (!el) { return; }
  el.textContent = texto || "";
  el.className = ok ? "recado ok" : "recado";
}

function opcoes(lista, selecionada) {
  return lista.map(function (v) {
    const sel = (v === selecionada) ? " selected" : "";
    return '<option value="' + escapar(v) + '"' + sel + ">" + escapar(v) + "</option>";
  }).join("");
}

function botoesFiltro(lista, ativo, acao) {
  return lista.map(function (v) {
    const cls = (v === ativo) ? ' class="ativo"' : "";
    return '<button' + cls + ' data-acao="' + acao + '" data-valor="' + escapar(v) + '">' +
             escapar(v) + "</button>";
  }).join("");
}


// ============================================================
//  ABA 1 - MURAL DE AVISOS
// ============================================================

function telaMural() {
  const lista = ["Todos"].concat(CONFIG.categorias);

  return '' +
    '<section class="painel">' +
      "<h2>Publicar um aviso</h2>" +
      '<div id="recadoAviso" class="recado"></div>' +

      '<label for="campoTitulo">Titulo</label>' +
      '<input id="campoTitulo" type="text" maxlength="60" placeholder="Ex.: Feira de Ciencias">' +

      '<label for="campoMensagem">Mensagem</label>' +
      '<textarea id="campoMensagem" maxlength="300" placeholder="Escreva o recado completo"></textarea>' +

      '<div class="linha">' +
        "<div>" +
          '<label for="campoCategoria">Categoria</label>' +
          '<select id="campoCategoria">' + opcoes(CONFIG.categorias) + "</select>" +
        "</div>" +
        "<div>" +
          '<label for="campoData">Data do aviso</label>' +
          '<input id="campoData" type="date" value="' + hojeISO() + '">' +
        "</div>" +
        "<div>" +
          '<label for="campoAutor">Quem publicou</label>' +
          '<input id="campoAutor" type="text" maxlength="30" placeholder="Ex.: Coordenacao">' +
        "</div>" +
      "</div>" +

      '<label style="display:flex;align-items:center;gap:8px;text-transform:none;font-size:0.9rem;">' +
        '<input type="checkbox" id="campoUrgente" style="width:auto;margin:0;"> Marcar como urgente' +
      "</label>" +

      '<button class="largo" data-acao="publicar">Publicar no mural</button>' +
    "</section>" +

    '<div class="filtros">' + botoesFiltro(lista, estado.filtroAviso, "filtrarAviso") + "</div>" +
    '<div id="listaAvisos">' + htmlAvisos() + "</div>";
}

function htmlAvisos() {
  const visiveis = avisos.filter(function (a) {
    return estado.filtroAviso === "Todos" || a.categoria === estado.filtroAviso;
  });

  if (visiveis.length === 0) {
    return '<div class="vazio">Nenhum aviso por aqui ainda.<br>' +
           "Publique o primeiro no formulario acima.</div>";
  }

  return visiveis.map(function (a) {
    const classe = a.urgente ? "aviso urgente" : "aviso";
    const selo = a.urgente ? '<span class="etiqueta alerta">Urgente</span>' : "";
    const confirmando = (estado.confirmando === "aviso:" + a.id);

    return '<article class="' + classe + '">' +
        '<span class="etiqueta">' + escapar(a.categoria) + "</span>" + selo +
        "<h3>" + escapar(a.titulo) + "</h3>" +
        "<p>" + escapar(a.mensagem) + "</p>" +
        '<div class="rodape-cartao">' +
          "<span>" + escapar(a.autor) + " &middot; " + escapar(formatarData(a.data)) + "</span>" +
          '<button class="apagar' + (confirmando ? " confirmando" : "") + '"' +
                  ' data-acao="apagarAviso" data-id="' + a.id + '">' +
            (confirmando ? "clique de novo para apagar" : "apagar") +
          "</button>" +
        "</div>" +
      "</article>";
  }).join("");
}

function publicarAviso() {
  const titulo    = document.getElementById("campoTitulo").value.trim();
  const mensagem  = document.getElementById("campoMensagem").value.trim();
  const categoria = document.getElementById("campoCategoria").value;
  const data      = document.getElementById("campoData").value;
  const autor     = document.getElementById("campoAutor").value.trim();
  const urgente   = document.getElementById("campoUrgente").checked;

  if (titulo === "")   { recado("recadoAviso", "Escreva um titulo para o aviso."); return; }
  if (mensagem === "") { recado("recadoAviso", "Escreva a mensagem do aviso."); return; }
  if (data === "")     { recado("recadoAviso", "Escolha a data do aviso."); return; }

  avisos.unshift({
    id: proximoId(),
    titulo: titulo,
    mensagem: mensagem,
    categoria: categoria,
    autor: autor === "" ? "Anonimo" : autor,
    data: data,
    urgente: urgente
  });

  salvar();

  document.getElementById("campoTitulo").value = "";
  document.getElementById("campoMensagem").value = "";
  document.getElementById("campoAutor").value = "";
  document.getElementById("campoUrgente").checked = false;

  document.getElementById("listaAvisos").innerHTML = htmlAvisos();
  atualizarRodape();
  recado("recadoAviso", "Aviso publicado.", true);
  document.getElementById("campoTitulo").focus();
}

function apagarAviso(id) {
  const chave = "aviso:" + id;

  // Primeiro clique pede confirmacao no proprio botao.
  if (estado.confirmando !== chave) {
    estado.confirmando = chave;
    document.getElementById("listaAvisos").innerHTML = htmlAvisos();
    return;
  }

  estado.confirmando = null;
  avisos = avisos.filter(function (a) { return a.id !== id; });
  salvar();
  document.getElementById("listaAvisos").innerHTML = htmlAvisos();
  atualizarRodape();
}


// ============================================================
//  ABA 2 - SIMULADOS
// ============================================================

function telaSimulados() {
  const topo =
    '<div class="subabas">' +
      '<button data-acao="subaba" data-valor="estudar"' +
        (estado.subAba === "estudar" ? ' class="ativo"' : "") + ">Estudar</button>" +
      '<button data-acao="subaba" data-valor="criar"' +
        (estado.subAba === "criar" ? ' class="ativo"' : "") + ">Criar simulado</button>" +
    "</div>";

  if (estado.subAba === "criar") { return topo + telaCriar(); }
  if (estado.simuladoAberto !== null) { return topo + telaQuiz(); }
  return topo + telaListaSimulados();
}


// ---- Estudar: a lista ---------------------------------------

function telaListaSimulados() {
  const usadas = [];
  simulados.forEach(function (s) {
    if (usadas.indexOf(s.materia) === -1) { usadas.push(s.materia); }
  });
  usadas.sort();

  const filtros = ["Todas"].concat(usadas);

  let corpo;
  if (simulados.length === 0) {
    corpo = '<div class="vazio">Nenhum simulado criado ainda.<br>' +
            'Use a aba <strong>Criar simulado</strong> para montar o primeiro.</div>';
  } else {
    const visiveis = simulados.filter(function (s) {
      return estado.filtroMateria === "Todas" || s.materia === estado.filtroMateria;
    });

    if (visiveis.length === 0) {
      corpo = '<div class="vazio">Nenhum simulado nessa materia.</div>';
    } else {
      corpo = visiveis.map(function (s) {
        const confirmando = (estado.confirmando === "sim:" + s.id);
        return '<article class="aviso">' +
            '<span class="etiqueta">' + escapar(s.materia) + "</span>" +
            "<h3>" + escapar(s.titulo) + "</h3>" +
            "<p>" + s.perguntas.length + " perguntas &middot; criado por " +
              escapar(s.autor) + " em " + escapar(formatarData(s.data)) + "</p>" +
            '<div class="rodape-cartao">' +
              '<button data-acao="abrirSimulado" data-id="' + s.id + '">Comecar simulado</button>' +
              '<button class="apagar' + (confirmando ? " confirmando" : "") + '"' +
                      ' data-acao="apagarSimulado" data-id="' + s.id + '">' +
                (confirmando ? "clique de novo para apagar" : "apagar") +
              "</button>" +
            "</div>" +
          "</article>";
      }).join("");
    }
  }

  const barra = (filtros.length > 1)
    ? '<div class="filtros">' + botoesFiltro(filtros, estado.filtroMateria, "filtrarMateria") + "</div>"
    : "";

  return barra + corpo;
}


// ---- Estudar: respondendo -----------------------------------

function simuladoAtual() {
  for (let i = 0; i < simulados.length; i++) {
    if (simulados[i].id === estado.simuladoAberto) { return simulados[i]; }
  }
  return null;
}

function telaQuiz() {
  const s = simuladoAtual();
  if (!s) { estado.simuladoAberto = null; return telaListaSimulados(); }

  let topo = "";

  if (estado.corrigido) {
    let acertos = 0;
    s.perguntas.forEach(function (p, i) {
      if (estado.respostas[i] === p.correta) { acertos++; }
    });
    const pct = Math.round((acertos / s.perguntas.length) * 100);
    topo = '<div class="placar">' +
             '<div class="nota">' + acertos + " de " + s.perguntas.length + "</div>" +
             "<p>" + pct + "% de acerto em " + escapar(s.materia) + "</p>" +
           "</div>";
  } else {
    topo = '<div class="painel" style="padding:18px 22px;">' +
             '<span class="etiqueta">' + escapar(s.materia) + "</span>" +
             '<h2 style="margin:6px 0 0;">' + escapar(s.titulo) + "</h2>" +
             '<p id="contadorQuiz" class="contador" style="margin:8px 0 0;">0 de ' +
               s.perguntas.length + " respondidas</p>" +
           "</div>";
  }

  const blocos = s.perguntas.map(function (p, i) {
    const marcada = estado.respostas[i];
    let classe = "bloco-pergunta";

    if (estado.corrigido) {
      classe += (marcada === p.correta) ? " certa" : " errada";
    }

    const alts = p.alternativas.map(function (texto, j) {
      let cls = "alternativa";
      let extra = "";

      if (estado.corrigido) {
        if (j === p.correta) { cls += " marca-certa"; extra = " (resposta certa)"; }
        else if (j === marcada) { cls += " marca-errada"; extra = " (sua resposta)"; }
      }

      const check = (marcada === j) ? " checked" : "";
      const trava = estado.corrigido ? " disabled" : "";

      return '<label class="' + cls + '">' +
               '<input type="radio" name="p' + i + '" value="' + j + '"' + check + trava +
                 ' data-pergunta="' + i + '">' +
               '<span class="letra">' + LETRAS[j] + ")</span>" +
               "<span>" + escapar(texto) + escapar(extra) + "</span>" +
             "</label>";
    }).join("");

    return '<div class="' + classe + '">' +
             '<div class="num-pergunta">Pergunta ' + (i + 1) + " de " + s.perguntas.length + "</div>" +
             '<div class="enunciado">' + escapar(p.enunciado) + "</div>" +
             alts +
           "</div>";
  }).join("");

  let acoes;
  if (estado.corrigido) {
    acoes = '<button data-acao="refazer">Refazer simulado</button> ' +
            '<button class="secundario" data-acao="voltarLista">Voltar para a lista</button>';
  } else {
    acoes = '<div id="recadoQuiz" class="recado"></div>' +
            '<button data-acao="corrigir">Corrigir simulado</button> ' +
            '<button class="secundario" data-acao="voltarLista">Voltar para a lista</button>';
  }

  return topo + blocos + '<div class="painel">' + acoes + "</div>";
}

function contarRespondidas() {
  return Object.keys(estado.respostas).length;
}

function corrigir() {
  const s = simuladoAtual();
  if (!s) { return; }

  if (contarRespondidas() < s.perguntas.length) {
    recado("recadoQuiz", "Responda todas as " + s.perguntas.length + " perguntas antes de corrigir.");
    return;
  }

  estado.corrigido = true;
  render();
  window.scrollTo(0, 0);
}


// ---- Criar simulado -----------------------------------------

function novoRascunho() {
  const lista = [];
  for (let i = 0; i < CONFIG.perguntasPorSimulado; i++) {
    lista.push({ enunciado: "", alternativas: ["", "", "", ""], correta: null });
  }
  return lista;
}

function telaCriar() {
  const blocos = rascunho.map(function (p, i) {
    const alts = p.alternativas.map(function (texto, j) {
      const check = (p.correta === j) ? " checked" : "";
      return '<div class="campo-alt">' +
               '<span class="letra" style="font-weight:700;color:var(--cor-texto-leve);">' +
                 LETRAS[j] + ")</span>" +
               '<input type="text" maxlength="160" data-campo="alt" data-p="' + i + '" data-j="' + j + '"' +
                 ' value="' + escapar(texto) + '" placeholder="Alternativa ' + LETRAS[j] + '">' +
               "<label>" +
                 '<input type="radio" name="correta' + i + '" value="' + j + '"' + check +
                   ' data-campo="correta" data-p="' + i + '"> certa' +
               "</label>" +
             "</div>";
    }).join("");

    return '<div class="bloco-pergunta">' +
             '<div class="num-pergunta">Pergunta ' + (i + 1) + " de " + rascunho.length + "</div>" +
             '<textarea maxlength="300" data-campo="enunciado" data-p="' + i + '"' +
               ' placeholder="Escreva a pergunta">' + escapar(p.enunciado) + "</textarea>" +
             alts +
           "</div>";
  }).join("");

  return '' +
    '<section class="painel">' +
      "<h2>Novo simulado</h2>" +
      '<div id="recadoCriar" class="recado"></div>' +
      '<div class="linha">' +
        "<div>" +
          '<label for="campoMateria">Materia</label>' +
          '<select id="campoMateria">' + opcoes(CONFIG.materias) + "</select>" +
        "</div>" +
        "<div>" +
          '<label for="campoTituloSim">Titulo do simulado</label>' +
          '<input id="campoTituloSim" type="text" maxlength="70" placeholder="Ex.: Revisao do 3o bimestre">' +
        "</div>" +
        "<div>" +
          '<label for="campoProfessor">Professor</label>' +
          '<input id="campoProfessor" type="text" maxlength="40" placeholder="Seu nome">' +
        "</div>" +
      "</div>" +
      '<p class="contador" id="contadorCriar">0 de ' + rascunho.length + " perguntas completas</p>" +
    "</section>" +
    blocos +
    '<section class="painel">' +
      '<div id="recadoCriarFim" class="recado"></div>' +
      '<button data-acao="salvarSimulado">Salvar simulado</button> ' +
      '<button class="secundario" data-acao="limparRascunho">Limpar tudo</button>' +
    "</section>";
}

function perguntaCompleta(p) {
  if (p.enunciado.trim() === "") { return false; }
  if (p.correta === null) { return false; }
  for (let j = 0; j < p.alternativas.length; j++) {
    if (p.alternativas[j].trim() === "") { return false; }
  }
  return true;
}

function atualizarContadorCriar() {
  const el = document.getElementById("contadorCriar");
  if (!el) { return; }
  let n = 0;
  rascunho.forEach(function (p) { if (perguntaCompleta(p)) { n++; } });
  el.textContent = n + " de " + rascunho.length + " perguntas completas";
}

function salvarSimulado() {
  const materia   = document.getElementById("campoMateria").value;
  const titulo    = document.getElementById("campoTituloSim").value.trim();
  const professor = document.getElementById("campoProfessor").value.trim();

  if (titulo === "") {
    recado("recadoCriarFim", "Escreva um titulo para o simulado.");
    recado("recadoCriar", "Escreva um titulo para o simulado.");
    return;
  }

  const faltando = [];
  rascunho.forEach(function (p, i) {
    if (!perguntaCompleta(p)) { faltando.push(i + 1); }
  });

  if (faltando.length > 0) {
    const texto = "Faltam completar as perguntas " + faltando.join(", ") +
                  ". Cada uma precisa de enunciado, as quatro alternativas e a resposta certa marcada.";
    recado("recadoCriarFim", texto);
    recado("recadoCriar", texto);
    return;
  }

  simulados.unshift({
    id: proximoId(),
    materia: materia,
    titulo: titulo,
    autor: professor === "" ? "Professor" : professor,
    data: hojeISO(),
    perguntas: rascunho.map(function (p) {
      return {
        enunciado: p.enunciado.trim(),
        alternativas: p.alternativas.map(function (t) { return t.trim(); }),
        correta: p.correta
      };
    })
  });

  salvar();
  rascunho = novoRascunho();
  estado.subAba = "estudar";
  estado.filtroMateria = "Todas";
  render();
  window.scrollTo(0, 0);
}

function apagarSimulado(id) {
  const chave = "sim:" + id;
  if (estado.confirmando !== chave) {
    estado.confirmando = chave;
    render();
    return;
  }
  estado.confirmando = null;
  simulados = simulados.filter(function (s) { return s.id !== id; });
  salvar();
  render();
}


// ============================================================
//  LIGACOES: um unico ouvinte para toda a pagina
// ============================================================

function proximoId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

document.addEventListener("click", function (ev) {
  const alvo = ev.target.closest("[data-acao]");
  if (!alvo) { return; }

  const acao = alvo.getAttribute("data-acao");
  const valor = alvo.getAttribute("data-valor");
  const id = alvo.getAttribute("data-id");

  // Qualquer clique que nao seja no proprio botao de apagar
  // desfaz a confirmacao pendente.
  if (acao !== "apagarAviso" && acao !== "apagarSimulado") {
    estado.confirmando = null;
  }

  if (acao === "aba") {
    estado.aba = valor;
    estado.simuladoAberto = null;
    estado.corrigido = false;
    render();
  } else if (acao === "subaba") {
    estado.subAba = valor;
    estado.simuladoAberto = null;
    estado.corrigido = false;
    render();
  } else if (acao === "publicar") {
    publicarAviso();
  } else if (acao === "apagarAviso") {
    apagarAviso(Number(id));
  } else if (acao === "filtrarAviso") {
    estado.filtroAviso = valor;
    render();
  } else if (acao === "filtrarMateria") {
    estado.filtroMateria = valor;
    render();
  } else if (acao === "abrirSimulado") {
    estado.simuladoAberto = Number(id);
    estado.respostas = {};
    estado.corrigido = false;
    render();
    window.scrollTo(0, 0);
  } else if (acao === "apagarSimulado") {
    apagarSimulado(Number(id));
  } else if (acao === "corrigir") {
    corrigir();
  } else if (acao === "refazer") {
    estado.respostas = {};
    estado.corrigido = false;
    render();
    window.scrollTo(0, 0);
  } else if (acao === "voltarLista") {
    estado.simuladoAberto = null;
    estado.corrigido = false;
    render();
    window.scrollTo(0, 0);
  } else if (acao === "salvarSimulado") {
    salvarSimulado();
  } else if (acao === "limparRascunho") {
    rascunho = novoRascunho();
    render();
  }
});

// Mudancas nos campos: guardadas sem redesenhar a tela,
// para nao tirar o cursor de onde a pessoa esta digitando.
document.addEventListener("input", function (ev) {
  const campo = ev.target.getAttribute("data-campo");
  if (campo === "enunciado") {
    rascunho[Number(ev.target.getAttribute("data-p"))].enunciado = ev.target.value;
    atualizarContadorCriar();
  } else if (campo === "alt") {
    const p = Number(ev.target.getAttribute("data-p"));
    const j = Number(ev.target.getAttribute("data-j"));
    rascunho[p].alternativas[j] = ev.target.value;
    atualizarContadorCriar();
  }
});

document.addEventListener("change", function (ev) {
  if (ev.target.getAttribute("data-campo") === "correta") {
    rascunho[Number(ev.target.getAttribute("data-p"))].correta = Number(ev.target.value);
    atualizarContadorCriar();
    return;
  }

  const pergunta = ev.target.getAttribute("data-pergunta");
  if (pergunta !== null && !estado.corrigido) {
    estado.respostas[Number(pergunta)] = Number(ev.target.value);
    const c = document.getElementById("contadorQuiz");
    const s = simuladoAtual();
    if (c && s) {
      c.textContent = contarRespondidas() + " de " + s.perguntas.length + " respondidas";
    }
    recado("recadoQuiz", "");
  }
});


// ============================================================
//  DESENHAR A TELA
// ============================================================

function render() {
  document.getElementById("abaMural").className = (estado.aba === "mural") ? "ativo" : "";
  document.getElementById("abaSimulados").className = (estado.aba === "simulados") ? "ativo" : "";

  document.getElementById("conteudo").innerHTML =
    (estado.aba === "mural") ? telaMural() : telaSimulados();

  if (estado.aba === "simulados" && estado.subAba === "criar") {
    atualizarContadorCriar();
  }

  atualizarRodape();
}

function atualizarRodape() {
  const a = avisos.length;
  const s = simulados.length;
  document.getElementById("rodape").textContent =
    a + (a === 1 ? " aviso" : " avisos") + "  |  " +
    s + (s === 1 ? " simulado" : " simulados") + "  |  " + CONFIG.rodape;
}

function iniciar() {
  document.getElementById("tituloEscola").textContent    = CONFIG.nomeDaEscola;
  document.getElementById("subtituloEscola").textContent = CONFIG.subtitulo;
  document.title = CONFIG.nomeDaEscola;

  document.getElementById("abaMural").setAttribute("data-acao", "aba");
  document.getElementById("abaMural").setAttribute("data-valor", "mural");
  document.getElementById("abaSimulados").setAttribute("data-acao", "aba");
  document.getElementById("abaSimulados").setAttribute("data-valor", "simulados");

  rascunho = novoRascunho();
  carregar();
  render();
}

iniciar();
