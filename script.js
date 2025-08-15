// script.js - lógica do jogo com validação das regras básicas de todas as peças

const tabuleiro = document.getElementById('tabuleiro');
const infoTurno = document.getElementById('infoTurno');

// Estado inicial do tabuleiro (linha 0 = topo, linha 7 = base)
const pecas = [
  ['♜','♞','♝','♛','♚','♝','♞','♜'],
  ['♟','♟','♟','♟','♟','♟','♟','♟'],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['♙','♙','♙','♙','♙','♙','♙','♙'],
  ['♖','♘','♗','♕','♔','♗','♘','♖']
];

let selecionada = null;
let turno = 'branco'; // branco começa

// Identifica cor da peça pelo símbolo
function corDaPeca(peca) {
  const brancas = ['♔','♕','♖','♗','♘','♙'];
  const pretas = ['♚','♛','♜','♝','♞','♟'];
  if (brancas.includes(peca)) return 'branco';
  if (pretas.includes(peca)) return 'preto';
  return null;
}

// Verifica se o caminho está livre em linha (mesma linha, colunas entre orig e dest)
function caminhoLivreLinha(linha, colunaInicio, colunaFim) {
  const inicio = Math.min(colunaInicio, colunaFim) + 1;
  const fim = Math.max(colunaInicio, colunaFim);
  for (let c = inicio; c < fim; c++) {
    if (pecas[linha][c] !== '') return false;
  }
  return true;
}

// Verifica se o caminho está livre na coluna (mesma coluna, linhas entre orig e dest)
function caminhoLivreColuna(coluna, linhaInicio, linhaFim) {
  const inicio = Math.min(linhaInicio, linhaFim) + 1;
  const fim = Math.max(linhaInicio, linhaFim);
  for (let l = inicio; l < fim; l++) {
    if (pecas[l][coluna] !== '') return false;
  }
  return true;
}

// Verifica se o caminho diagonal está livre (bispo/dama diagonal)
function caminhoLivreDiagonal(origemLinha, origemColuna, destinoLinha, destinoColuna) {
  const passos = Math.abs(destinoLinha - origemLinha);
  const dirLinha = destinoLinha > origemLinha ? 1 : -1;
  const dirColuna = destinoColuna > origemColuna ? 1 : -1;

  for (let i = 1; i < passos; i++) {
    const linha = origemLinha + i * dirLinha;
    const coluna = origemColuna + i * dirColuna;
    if (pecas[linha][coluna] !== '') return false;
  }
  return true;
}

/**
 * Valida o movimento de acordo com o tipo da peça e estado atual (pecas).
 * Retorna true se válido, false caso contrário.
 *
 * Observações:
 * - Não verifica se o movimento deixa o próprio rei em xeque (isso é parte da lógica de xeque/xeque-mate).
 * - Não implementa roque, en-passant, promoção automática (promoção pode ser adicionada).
 */
function movimentoValido(peca, origemLinha, origemColuna, destinoLinha, destinoColuna) {
  // Se não há peça origem -> inválido
  if (!peca) return false;

  const destinoPeca = pecas[destinoLinha][destinoColuna];
  const corOrigem = corDaPeca(peca);
  const corDestino = corDaPeca(destinoPeca);

  // Não pode capturar peça da mesma cor
  if (corDestino === corOrigem) return false;

  const dLinha = destinoLinha - origemLinha;
  const dColuna = destinoColuna - origemColuna;
  const absDLinha = Math.abs(dLinha);
  const absDColuna = Math.abs(dColuna);

  switch (peca) {
    // CAVALO
    case '♘': case '♞':
      return ( (absDLinha === 2 && absDColuna === 1) || (absDLinha === 1 && absDColuna === 2) );

    // TORRE
    case '♖': case '♜':
      if (origemLinha === destinoLinha) {
        // mesmo linha -> verificar caminho entre colunas
        return caminhoLivreLinha(origemLinha, origemColuna, destinoColuna);
      }
      if (origemColuna === destinoColuna) {
        // mesma coluna -> verificar caminho entre linhas
        return caminhoLivreColuna(origemColuna, origemLinha, destinoLinha);
      }
      return false;

    // BISPO
    case '♗': case '♝':
      if (absDLinha === absDColuna) {
        return caminhoLivreDiagonal(origemLinha, origemColuna, destinoLinha, destinoColuna);
      }
      return false;

    // DAMA (torre + bispo)
    case '♕': case '♛':
      if (origemLinha === destinoLinha) {
        return caminhoLivreLinha(origemLinha, origemColuna, destinoColuna);
      }
      if (origemColuna === destinoColuna) {
        return caminhoLivreColuna(origemColuna, origemLinha, destinoLinha);
      }
      if (absDLinha === absDColuna) {
        return caminhoLivreDiagonal(origemLinha, origemColuna, destinoLinha, destinoColuna);
      }
      return false;

    // REI (movimento de 1 casa em qualquer direção) - roque não implementado aqui
    case '♔': case '♚':
      return (absDLinha <= 1 && absDColuna <= 1);

    // PEÃO BRANCO (♙) - se move "para cima" no array (linha diminui)
    case '♙': {
      // Avanço direto (mesma coluna) - só se destino vazio
      if (destinoColuna === origemColuna && pecas[destinoLinha][destinoColuna] === '') {
        // 1 casa para frente
        if (dLinha === -1) return true;
        // 2 casas no primeiro movimento (linha origem 6 -> pode ir para 4), caminho entre as duas deve estar livre
        if (origemLinha === 6 && dLinha === -2 && pecas[origemLinha - 1][origemColuna] === '') return true;
      }
      // Captura: uma diagonal para frente (tem que haver peça adversária)
      if (absDColuna === 1 && dLinha === -1 && corDestino === 'preto') return true;

      // en-passant e promoção não implementados aqui
      return false;
    }

    // PEÃO PRETO (♟) - se move "para baixo" no array (linha aumenta)
    case '♟': {
      if (destinoColuna === origemColuna && pecas[destinoLinha][destinoColuna] === '') {
        if (dLinha === 1) return true;
        if (origemLinha === 1 && dLinha === 2 && pecas[origemLinha + 1][origemColuna] === '') return true;
      }
      // Captura diagonal para frente (tem que haver peça adversária)
      if (absDColuna === 1 && dLinha === 1 && corDestino === 'branco') return true;

      return false;
    }

    default:
      return false;
  }
}

// Cria o tabuleiro DOM a partir do array pecas
function criarTabuleiro() {
  tabuleiro.innerHTML = '';

  for (let linha = 0; linha < 8; linha++) {
    for (let coluna = 0; coluna < 8; coluna++) {
      const casa = document.createElement('div');
      casa.classList.add('casa');
      casa.dataset.linha = linha;
      casa.dataset.coluna = coluna;

      if ((linha + coluna) % 2 === 0) {
        casa.classList.add('clara');
      } else {
        casa.classList.add('escura');
      }

      casa.textContent = pecas[linha][coluna];

      casa.addEventListener('click', () => {
        tratarCliqueCasa(casa);
      });

      tabuleiro.appendChild(casa);
    }
  }

  atualizarInfoTurno();
}

// Tratar clique numa casa (selecionar / mover)
function tratarCliqueCasa(casa) {
  const pecaNaCasa = casa.textContent;
  const cor = corDaPeca(pecaNaCasa);

  if (selecionada) {
    // Se clicar na mesma casa -> deseleciona
    if (casa === selecionada) {
      removerSelecao();
      return;
    }

    // Tentar mover da selecionada para a casa clicada
    moverPeca(selecionada, casa);
    removerSelecao();
  } else {
    // Seleciona somente se houver peça da cor do turno
    if (pecaNaCasa !== '' && cor === turno) {
      selecionarCasa(casa);
    }
  }
}

function selecionarCasa(casa) {
  selecionada = casa;
  casa.classList.add('selecionada');
}

function removerSelecao() {
  if (selecionada) {
    selecionada.classList.remove('selecionada');
    selecionada = null;
  }
}

// Executa movimentação (aplica validações gerais + chama movimentoValido)
function moverPeca(origem, destino) {
  const pecaOrigem = origem.textContent;
  const pecaDestino = destino.textContent;

  // Verifica se é a vez da cor da peça
  const corOrigem = corDaPeca(pecaOrigem);
  if (corOrigem !== turno) {
    alert('Não é a sua vez!');
    return;
  }

  // Não capturar peça própria (movimentoValido já checa, mas reforço)
  const corDestino = corDaPeca(pecaDestino);
  if (corDestino === corOrigem) {
    alert('Você não pode capturar suas próprias peças!');
    return;
  }

  const linhaOrigem = Number(origem.dataset.linha);
  const colunaOrigem = Number(origem.dataset.coluna);
  const linhaDestino = Number(destino.dataset.linha);
  const colunaDestino = Number(destino.dataset.coluna);

  // Verifica se o movimento é válido para a peça
  const valido = movimentoValido(pecaOrigem, linhaOrigem, colunaOrigem, linhaDestino, colunaDestino);
  if (!valido) {
    alert('Movimento inválido!');
    return;
  }

  // Atualiza estado (array e DOM)
  destino.textContent = pecaOrigem;
  origem.textContent = '';

  pecas[linhaDestino][colunaDestino] = pecaOrigem;
  pecas[linhaOrigem][colunaOrigem] = '';

  // Alterna turno
  turno = (turno === 'branco') ? 'preto' : 'branco';
  atualizarInfoTurno();

  // Após mover, você pode inserir aqui:
  // - verificação de xeque para o jogador que ficou em xeque
  // - verificação de xeque-mate
  // - promoção (se peão chegou na última linha)
  // - registro da jogada no histórico
}

// Atualiza texto do turno no topo
function atualizarInfoTurno() {
  infoTurno.textContent = `Turno: ${turno.charAt(0).toUpperCase() + turno.slice(1)}`;
}

// Inicializa
criarTabuleiro();