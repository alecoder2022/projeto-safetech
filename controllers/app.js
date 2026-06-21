// Salva as entradas localmente no browser
class StorageService {
  static salvar(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
  }

  static carregar(chave) {
    const dados = localStorage.getItem(chave);

    return dados ? JSON.parse(dados) : [];
  }
}

// Formata a data para o padrão brasileiro
function formatarDataBR(dataISO) {
  if (!dataISO) return "";

  const [ano, mes, dia] = dataISO.split("-");

  return `${dia}/${mes}/${ano}`;
}

class Colaborador {
  #id;
  #nome;
  #setor;
  #cargo;
  #status;

  constructor(id, nome, setor, cargo, status = "Ativo") {
    this.#id = id;
    this.#nome = nome;
    this.#setor = setor;
    this.#cargo = cargo;
    this.#status = status;
  }

  get id() { return this.#id; }
  get nome() { return this.#nome; }
  get setor() { return this.#setor; }
  get cargo() { return this.#cargo; }
  get status() { return this.#status; }

  set nome(valor) { this.#nome = valor; }
  set setor(valor) { this.#setor = valor; }
  set cargo(valor) { this.#cargo = valor; }
  set status(valor) { this.#status = valor; }

  toJSON() {
    return {
      id: this.#id,
      nome: this.#nome,
      setor: this.#setor,
      cargo: this.#cargo,
      status: this.#status
    };
  }
}

class ColaboradorController {
  constructor() {
    this.modal = new bootstrap.Modal(
      document.getElementById("colaboradorModal"),
    );

    this.btnSalvar = document.getElementById("btnSalvar");

    this.btnSalvar.addEventListener("click", () => this.salvar());

    this.colaboradores = StorageService.carregar("colaboradores").map(
      (c) => new Colaborador(c.id, c.nome, c.setor, c.cargo, c.status),
    );

    this.inputPesquisa =
    document.getElementById(
        "pesquisaColaborador"
    ); // Adicionado recentemente

    this.inputPesquisa.addEventListener(
        "input",
        () => this.pesquisar()
    ); // Adicionado recentemente

    this.tabela = document.getElementById("tabelaColaboradores");

    this.cardTotal = document.getElementById("totalColaboradores");

    this.btnNovo = document.getElementById("btnNovoCadastro");

    this.btnNovo.addEventListener("click", () => this.novoCadastro());

    if (this.colaboradores.length === 0) {
      this.carregarExemplo();
    }

    this.atualizarTabela();
  }

  pesquisar() {

    const termo =
        this.inputPesquisa.value
            .toLowerCase()
            .trim();

    const filtrados =
        this.colaboradores.filter(
            colaborador =>

                colaborador.nome
                    .toLowerCase()
                    .includes(termo)

                ||

                colaborador.setor
                    .toLowerCase()
                    .includes(termo)

                ||

                colaborador.cargo
                    .toLowerCase()
                    .includes(termo)

                ||

                colaborador.status
                    .toLowerCase()
                    .includes(termo)
        );

    this.renderizarPesquisa(
        filtrados
    );

    if (termo === "") {
      this.atualizarTabela();
      return;
    }

  } // Adicionado recentemente

  renderizarPesquisa(lista) {

    this.tabela.innerHTML = "";

    lista.forEach(
        colaborador => {

            const linha =
                document.createElement(
                    "tr"
                );

            linha.innerHTML = `
                <td>${colaborador.id}</td>
                <td>${colaborador.nome}</td>
                <td>${colaborador.setor}</td>
                <td>${colaborador.cargo}</td>

                <td>
                    <span class="${this.getClasseStatus(colaborador.status)}">
                        ${colaborador.status}
                    </span>
                </td>

                <td>

                    <button
                        class="btn-action edit"
                        data-id="${colaborador.id}">
                        ✏
                    </button>

                    <button
                        class="btn-action delete"
                        data-id="${colaborador.id}">
                        🗑
                    </button>

                </td>
            `;

            this.tabela.appendChild(
                linha
            );

        }
    );

    this.adicionarEventos();

  } // Adicionado recentemente

  carregarExemplo() {
    this.colaboradores.push(
      new Colaborador(1, "João Silva", "Produção", "Operador"),
    );

    this.colaboradores.push(
      new Colaborador(2, "Maria Souza", "RH", "Analista"),
    );

    this.atualizarTabela();
  }

  gerarId() {
    if (this.colaboradores.length === 0) {
      return 1;
    }

    return Math.max(...this.colaboradores.map((c) => c.id)) + 1;
  }

  novoCadastro() {
    document.getElementById("colaboradorId").value = "";
    document.getElementById("formColaborador").reset();
    this.modal.show();
  }

  editar(id) {
    const colaborador = this.colaboradores.find((c) => c.id === id);

    document.getElementById("colaboradorId").value = colaborador.id;

    document.getElementById("nome").value = colaborador.nome;

    document.getElementById("setor").value = colaborador.setor;

    document.getElementById("cargo").value = colaborador.cargo;

    document.getElementById("status").value = colaborador.status;

    this.modal.show();
  }

  excluir(id) {
    const confirmar = confirm("Deseja realmente excluir?");

    if (!confirmar) return;

    this.colaboradores = this.colaboradores.filter((c) => c.id !== id);

    this.salvarLocal();

    this.atualizarTabela();
  }

  salvarLocal() {
    StorageService.salvar("colaboradores", this.colaboradores);
  }

  salvar() {
    const id = document.getElementById("colaboradorId").value;

    const nome = document.getElementById("nome").value;

    const setor = document.getElementById("setor").value;

    const cargo = document.getElementById("cargo").value;

    const status = document.getElementById("status").value;

    if (!nome || !setor || !cargo) {
      alert("Preencha todos os campos.");

      return;
    }

    if (id === "") {
      const colaborador = new Colaborador(
        this.gerarId(),
        nome,
        setor,
        cargo,
        status,
      );

      this.colaboradores.push(colaborador);
    } else {
      const colaborador = this.colaboradores.find((c) => c.id == id);

      colaborador.nome = nome;
      colaborador.setor = setor;
      colaborador.cargo = cargo;
      colaborador.status = status;
    }

    this.salvarLocal();

    this.modal.hide();

    this.atualizarTabela();
  }

  atualizarCard() {
    this.cardTotal.textContent = this.colaboradores.length;
  }

  getClasseStatus(status) {
    switch (status) {
      case "Ativo":
        return "badge bg-success";

      case "Afastado":
        return "badge bg-danger";

      case "Férias":
        return "badge bg-warning text-dark";

      default:
        return "badge bg-secondary";
    }
  }

  atualizarTabela() {
    this.tabela.innerHTML = "";

    this.colaboradores.forEach((colaborador) => {
      const linha = document.createElement("tr");

      linha.innerHTML = `
                    <td>${colaborador.id}</td>
                    <td>${colaborador.nome}</td>
                    <td>${colaborador.setor}</td>
                    <td>${colaborador.cargo}</td>

                    <td>
                        <span class="${this.getClasseStatus(colaborador.status)}">
                            ${colaborador.status}
                        </span>
                    </td>

                    <td>

                        <button
                            class="btn-action edit"
                            data-id="${colaborador.id}">
                            ✏
                        </button>

                        <button
                            class="btn-action delete"
                            data-id="${colaborador.id}">
                            🗑
                        </button>

                    </td>
                `;

      this.tabela.appendChild(linha);
    });

    this.adicionarEventos();

    this.atualizarCard();
  }

  adicionarEventos() {
    document.querySelectorAll(".edit").forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.dataset.id);

        this.editar(id);
      };
    });

    document.querySelectorAll(".delete").forEach((btn) => {
      btn.onclick = () => {
        const id = Number(btn.dataset.id);

        this.excluir(id);
      };
    });
  }
}

class EPI {
  constructor(id, nome, quantidade, validade) {
    this.id = id;
    this.nome = nome;
    this.quantidade = quantidade;
    this.validade = validade;
  }
}

class Acidente {
  constructor(id, colaborador, tipo, data, gravidade) {
    this.id = id;
    this.colaborador = colaborador;
    this.tipo = tipo;
    this.data = data;
    this.gravidade = gravidade;
  }
}

class EPIController {
  constructor() {
    //this.epis = [];
    this.epis = StorageService.carregar("epis").map(
      (e) => new EPI(e.id, e.nome, e.quantidade, e.validade),
    );

    this.tabela = document.getElementById("tabelaEPIs");

    this.modal = new bootstrap.Modal(document.getElementById("epiModal"));

    document
      .getElementById("btnNovoEPI")
      .addEventListener("click", () => this.novo());

    document
      .getElementById("btnSalvarEPI")
      .addEventListener("click", () => this.salvar());

    this.renderizar();
  }

  novo() {
    document.getElementById("formEPI").reset();

    document.getElementById("epiId").value = "";

    this.modal.show();
  }

  salvarLocal() {
    StorageService.salvar("epis", this.epis);
  }

  salvar() {
    const id = document.getElementById("epiId").value;

    const nome = document.getElementById("epiNome").value;

    const quantidade = document.getElementById("epiQuantidade").value;

    const validade = document.getElementById("epiValidade").value;

    if (id === "") {
      this.epis.push(new EPI(this.epis.length + 1, nome, quantidade, validade));
    } else {
      const epi = this.epis.find((e) => e.id == id);

      epi.nome = nome;
      epi.quantidade = quantidade;
      epi.validade = validade;
    }

    this.salvarLocal();

    this.modal.hide();

    this.renderizar();
  }

  editar(id) {
    const epi = this.epis.find((e) => e.id === id);

    if (!epi) return;

    document.getElementById("epiId").value = epi.id;

    document.getElementById("epiNome").value = epi.nome;

    document.getElementById("epiQuantidade").value = epi.quantidade;

    document.getElementById("epiValidade").value = epi.validade;

    this.modal.show();
  }

  excluir(id) {
    this.epis = this.epis.filter((epi) => epi.id !== id);

    this.salvarLocal();

    this.renderizar();
  }

  renderizar() {
    this.tabela.innerHTML = "";

    this.epis.forEach((epi) => {
      this.tabela.innerHTML += `
            <tr>
                <td>${epi.id}</td>
                <td>${epi.nome}</td>
                <td>${epi.quantidade}</td>
                <td>${formatarDataBR(epi.validade)}</td>
                <td>

                    <button
                        onclick="epiController.editar(${epi.id})"
                        class="btn-action edit">
                        ✏
                    </button>

                    <button
                        onclick="epiController.excluir(${epi.id})"
                        class="btn-action delete">
                        🗑
                    </button>

                </td>
            </tr>
        `;
    });
  }
}

class AcidenteController {
  constructor() {
    this.acidentes = StorageService.carregar("acidentes").map(
      (a) => new Acidente(a.id, a.colaborador, a.tipo, a.data, a.gravidade),
    );

    this.tabela = document.getElementById("tabelaAcidentes");

    this.modal = new bootstrap.Modal(document.getElementById("acidenteModal"));

    document
      .getElementById("btnNovoAcidente")
      .addEventListener("click", () => this.novo());

    document
      .getElementById("btnSalvarAcidente")
      .addEventListener("click", () => this.salvar());

    this.renderizar();
  }

  novo() {
    document.getElementById("formAcidente").reset();

    document.getElementById("acidenteId").value = "";

    this.modal.show();
  }

  salvarLocal() {
    StorageService.salvar("acidentes", this.acidentes);
  }

  salvar() {
    const id = document.getElementById("acidenteId").value;

    const colaborador = document.getElementById("acidenteColaborador").value;

    const tipo = document.getElementById("acidenteTipo").value;

    const data = document.getElementById("acidenteData").value;

    const gravidade = document.getElementById("acidenteGravidade").value;

    if (id === "") {
      this.acidentes.push(
        new Acidente(
          this.acidentes.length + 1,
          colaborador,
          tipo,
          data,
          gravidade,
        ),
      );
    } else {
      const acidente = this.acidentes.find((a) => a.id == id);

      acidente.colaborador = colaborador;

      acidente.tipo = tipo;

      acidente.data = data;

      acidente.gravidade = gravidade;
    }

    this.salvarLocal();

    this.modal.hide();

    this.renderizar();
  }

  editar(id) {
    const acidente = this.acidentes.find((a) => a.id === id);

    if (!acidente) return;

    document.getElementById("acidenteId").value = acidente.id;

    document.getElementById("acidenteColaborador").value = acidente.colaborador;

    document.getElementById("acidenteTipo").value = acidente.tipo;

    document.getElementById("acidenteData").value = acidente.data;

    document.getElementById("acidenteGravidade").value = acidente.gravidade;

    this.modal.show();
  }

  excluir(id) {
    this.acidentes = this.acidentes.filter((acidente) => acidente.id !== id);

    this.salvarLocal();

    this.renderizar();
  }

  renderizar() {
    this.tabela.innerHTML = "";

    this.acidentes.forEach((acidente) => {
      this.tabela.innerHTML += `
                <tr>
                    <td>${acidente.id}</td>
                    <td>${acidente.colaborador}</td>
                    <td>${acidente.tipo}</td>
                    <td>${formatarDataBR(acidente.data)}</td>
                    <td>${acidente.gravidade}</td>

                    <td>

                        <button
                            onclick="acidenteController.editar(${acidente.id})"
                            class="btn-action edit">
                            ✏
                        </button>

                        <button
                            onclick="acidenteController.excluir(${acidente.id})"
                            class="btn-action delete">
                            🗑
                        </button>

                    </td>

                </tr>
            `;
    });
  }
}

class RelatorioController {
  constructor(colaboradorController, epiController, acidenteController) {
    this.colaboradores = colaboradorController;

    this.epis = epiController;

    this.acidentes = acidenteController;
  }

  atualizar() {
    document.getElementById("relTotalEPIs").textContent = this.epis.epis.length;

    document.getElementById("relTotalAcidentes").textContent =
      this.acidentes.acidentes.length;

    document.getElementById("totalAcidentes").textContent =
      this.acidentes.acidentes.length;

    document.getElementById("relColaboradoresAtivos").textContent =
      this.colaboradores.colaboradores.filter(
        (c) => c.status === "Ativo",
      ).length;
  }
}

const colaboradorController = new ColaboradorController();

const epiController = new EPIController();

const acidenteController = new AcidenteController();

const relatorioController = new RelatorioController(
  colaboradorController,
  epiController,
  acidenteController,
);

setInterval(() => {
  relatorioController.atualizar();
}, 1000);
