// Motor de recomendação v0: regras de visagismo em tabela (camada 1 da seção 6.7
// da especificação). Puro e determinístico; o perfil vem da análise (TASK-14).
//
// RN03: toda recomendação sai com pelo menos dois motivos legíveis.
// RN04: corte incompatível com o fio é excluído ou rotulado com alerta.
// RN07: a saída carrega VERSAO_REGRAS para auditoria.

export const VERSAO_REGRAS = 2;

export type FormatoRosto =
  | 'oval'
  | 'redondo'
  | 'quadrado'
  | 'retangular'
  | 'coracao'
  | 'diamante'
  | 'triangular';

export type TipoFio = 'liso' | 'ondulado' | 'cacheado' | 'crespo';
export type Densidade = 'baixa' | 'media' | 'alta';
export type LinhaCabelo = 'cheia' | 'entradas-leves' | 'entradas-marcadas';
export type Manutencao = 'baixa' | 'media' | 'alta';
/** O app é multi-gênero: corte não tem gênero, tem comprimento. */
export type Comprimento = 'curto' | 'medio' | 'longo';

export type Perfil = {
  formato: FormatoRosto;
  tipoFio: TipoFio;
  densidade: Densidade;
  linha: LinhaCabelo;
  /** Preferência do usuário (RF03); ausente ou 'qualquer' = catálogo inteiro. */
  comprimento?: Comprimento | 'qualquer';
};

export type Recomendacao = {
  corteId: string;
  nome: string;
  score: number;
  motivos: string[];
  alertas: string[];
  manutencao: Manutencao;
  comprimento: Comprimento;
  versaoRegras: number;
};

type PontoComMotivo = { pontos: number; motivo: string };

type Corte = {
  id: string;
  nome: string;
  manutencao: Manutencao;
  comprimento: Comprimento;
  /** Afinidade por formato (0-40) com o motivo legível. Formato ausente = neutro (10, sem motivo). */
  formatos: Partial<Record<FormatoRosto, PontoComMotivo>>;
  /** Afinidade por fio (até ±25). Motivo quando positivo; alerta quando negativo. */
  fios: Partial<Record<TipoFio, { pontos: number; motivo?: string; alerta?: string }>>;
  /** true = o corte simplesmente não existe nesse fio sem química (RN04: excluir). */
  incompativelCom?: TipoFio[];
  densidades?: Partial<Record<Densidade, PontoComMotivo>>;
  linhas?: Partial<Record<LinhaCabelo, PontoComMotivo>>;
};

const BASE = 45;
const NEUTRO_FORMATO = 10;

export const CATALOGO: Corte[] = [
  {
    id: 'textured-crop',
    nome: 'Textured Crop',
    manutencao: 'baixa',
    comprimento: 'curto',
    formatos: {
      quadrado: { pontos: 32, motivo: 'Volume no topo alonga o rosto quadrado' },
      redondo: { pontos: 26, motivo: 'A franja reta curta estrutura o rosto redondo' },
      oval: { pontos: 24, motivo: 'Formato oval aceita o topo texturizado sem ajustes' },
      retangular: { pontos: 10, motivo: 'Topo baixo evita alongar ainda mais o rosto' },
    },
    fios: {
      ondulado: { pontos: 18, motivo: 'A textura natural do fio ondulado faz o trabalho do corte' },
      liso: { pontos: 10, motivo: 'Fio liso segura a franja do crop no lugar' },
      cacheado: { pontos: 8, motivo: 'Cacho curto vira a textura do topo' },
      crespo: { pontos: 4 },
    },
    densidades: { media: { pontos: 6, motivo: 'Densidade média sustenta o topo sem pesar' } },
    linhas: { 'entradas-leves': { pontos: 8, motivo: 'A franja do crop cobre entradas leves' } },
  },
  {
    id: 'mid-fade-topo-medio',
    nome: 'Mid Fade com Topo Médio',
    manutencao: 'media',
    comprimento: 'curto',
    formatos: {
      quadrado: { pontos: 28, motivo: 'Laterais curtas afinam a mandíbula marcada' },
      redondo: { pontos: 30, motivo: 'Altura no topo e lateral rente alongam o rosto redondo' },
      oval: { pontos: 24, motivo: 'Proporção clássica para o rosto oval' },
      diamante: { pontos: 18, motivo: 'O degradê médio equilibra as maçãs largas' },
      coracao: { pontos: 16, motivo: 'Laterais limpas equilibram a testa mais larga' },
      triangular: { pontos: 18, motivo: 'Lateral rente afina a mandíbula larga' },
    },
    fios: {
      liso: { pontos: 12, motivo: 'Fio liso desenha a transição do fade com precisão' },
      ondulado: { pontos: 14, motivo: 'A onda dá movimento ao topo médio' },
      cacheado: { pontos: 12, motivo: 'O contraste cacho em cima e pele embaixo valoriza o corte' },
      crespo: { pontos: 10, motivo: 'Base do afro fade: textura em cima, transição limpa' },
    },
    densidades: { alta: { pontos: 6, motivo: 'Densidade alta preenche o topo médio' } },
  },
  {
    id: 'franja-lateral',
    nome: 'Franja Lateral',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      quadrado: { pontos: 24, motivo: 'A diagonal da franja quebra a simetria e suaviza os ângulos' },
      retangular: { pontos: 26, motivo: 'A franja encurta visualmente o rosto comprido' },
      coracao: { pontos: 24, motivo: 'Cobre parte da testa larga do rosto coração' },
      diamante: { pontos: 20, motivo: 'Suaviza a testa estreita do rosto diamante' },
    },
    fios: {
      liso: { pontos: 16, motivo: 'A franja lateral assenta naturalmente no fio liso' },
      ondulado: { pontos: 10, motivo: 'A onda dá caimento vivo à franja' },
      cacheado: { pontos: -8, alerta: 'Cacho encurta a franja ao secar — pede comprimento extra' },
    },
    incompativelCom: ['crespo'],
    linhas: { 'entradas-leves': { pontos: 10, motivo: 'A franja disfarça entradas leves' } },
  },
  {
    id: 'pompadour-curto',
    nome: 'Pompadour Curto',
    manutencao: 'alta',
    comprimento: 'curto',
    formatos: {
      quadrado: { pontos: 22, motivo: 'Altura no topo equilibra a largura da testa' },
      redondo: { pontos: 24, motivo: 'O volume vertical alonga o rosto redondo' },
      oval: { pontos: 20, motivo: 'Clássico que o rosto oval carrega sem esforço' },
      triangular: { pontos: 18, motivo: 'Volume no topo compensa a mandíbula larga' },
    },
    fios: {
      liso: { pontos: 14, motivo: 'Fio liso modela o pompadour com finalizador' },
      ondulado: { pontos: 8, motivo: 'A onda dá corpo extra ao volume' },
      cacheado: { pontos: -6, alerta: 'Exige escova ou produto para alinhar o volume' },
      crespo: { pontos: -10, alerta: 'Só com alisamento ou texturização química' },
    },
    densidades: {
      baixa: { pontos: -6, motivo: 'Densidade baixa não sustenta o volume do topo' },
      alta: { pontos: 8, motivo: 'Densidade alta sustenta o volume sem truque' },
    },
  },
  {
    id: 'buzz-cut',
    nome: 'Buzz Cut',
    manutencao: 'baixa',
    comprimento: 'curto',
    formatos: {
      oval: { pontos: 26, motivo: 'Expõe as proporções equilibradas do rosto oval' },
      quadrado: { pontos: 18, motivo: 'Valoriza o maxilar definido' },
      diamante: { pontos: 16, motivo: 'Mostra a estrutura óssea do rosto diamante' },
      triangular: { pontos: 10, motivo: 'Uniforme, tira o peso visual da mandíbula' },
      coracao: { pontos: 8, motivo: 'Assume o formato e desvia o foco da testa' },
      redondo: { pontos: -4, motivo: 'Sem volume para alongar, o rosto redondo fica mais evidente' },
    },
    fios: {
      liso: { pontos: 8, motivo: 'Funciona em qualquer fio — é máquina e pente' },
      ondulado: { pontos: 8, motivo: 'Funciona em qualquer fio — é máquina e pente' },
      cacheado: { pontos: 10, motivo: 'Realça o desenho do cacho rente' },
      crespo: { pontos: 12, motivo: 'Base do corte baixo: limpo, uniforme e sem manutenção' },
    },
    linhas: {
      'entradas-marcadas': { pontos: 12, motivo: 'Uniformiza a linha do cabelo e assume as entradas' },
    },
  },
  {
    id: 'side-part',
    nome: 'Side Part Clássico',
    manutencao: 'media',
    comprimento: 'curto',
    formatos: {
      oval: { pontos: 26, motivo: 'O risco lateral é o clássico do rosto oval' },
      retangular: { pontos: 20, motivo: 'A divisão lateral tira altura do rosto comprido' },
      redondo: { pontos: 16, motivo: 'A assimetria do risco afina o rosto redondo' },
    },
    fios: {
      liso: { pontos: 16, motivo: 'O risco pede fio liso para ficar desenhado' },
      ondulado: { pontos: 6, motivo: 'Com finalizador, a onda mantém o risco' },
      cacheado: { pontos: -10, alerta: 'O risco se perde no cacho sem produto pesado' },
    },
    incompativelCom: ['crespo'],
  },
  {
    id: 'french-crop-pesado',
    nome: 'French Crop com Franja Pesada',
    manutencao: 'baixa',
    comprimento: 'curto',
    formatos: {
      retangular: { pontos: 28, motivo: 'A franja pesada encurta o terço superior do rosto' },
      coracao: { pontos: 22, motivo: 'Reduz a testa larga do rosto coração' },
      quadrado: { pontos: 16, motivo: 'A linha reta da franja conversa com os ângulos do rosto' },
    },
    fios: {
      liso: { pontos: 12, motivo: 'A franja reta assenta no fio liso' },
      ondulado: { pontos: 12, motivo: 'A versão texturizada vive bem na onda' },
      cacheado: { pontos: 6, motivo: 'Franja cacheada pesada funciona com comprimento extra' },
      crespo: { pontos: -4, alerta: 'A franja pede encolhimento calculado — alinhar com o barbeiro' },
    },
    linhas: {
      'entradas-leves': { pontos: 12, motivo: 'A franja pesada esconde entradas leves' },
      'entradas-marcadas': { pontos: 14, motivo: 'Cobre entradas marcadas sem cirurgia' },
    },
  },
  {
    id: 'afro-medio',
    nome: 'Afro Médio Definido',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      retangular: { pontos: 14, motivo: 'O volume lateral equilibra o rosto comprido' },
      diamante: { pontos: 18, motivo: 'A moldura arredondada suaviza as maçãs salientes' },
      oval: { pontos: 18, motivo: 'Moldura cheia que o rosto oval sustenta' },
      triangular: { pontos: 16, motivo: 'Volume no topo rebalanceia a mandíbula larga' },
      coracao: { pontos: 12, motivo: 'A moldura cheia reequilibra testa e queixo' },
      quadrado: { pontos: 12, motivo: 'A moldura arredondada suaviza os ângulos do rosto' },
    },
    fios: {
      crespo: { pontos: 22, motivo: 'Desenhado para a estrutura do fio crespo' },
      cacheado: { pontos: 14, motivo: 'Cacho fechado sustenta a forma do afro' },
    },
    incompativelCom: ['liso', 'ondulado'],
    densidades: { alta: { pontos: 8, motivo: 'Densidade alta dá a forma cheia do afro' } },
  },
  {
    id: 'curly-top-fade',
    nome: 'Curly Top com Fade',
    manutencao: 'media',
    comprimento: 'curto',
    formatos: {
      quadrado: { pontos: 20, motivo: 'O cacho no topo suaviza os ângulos do rosto' },
      retangular: { pontos: 18, motivo: 'Volume controlado sem alongar o rosto' },
      redondo: { pontos: 20, motivo: 'Altura do cacho mais lateral rente alongam o rosto redondo' },
      oval: { pontos: 20, motivo: 'Textura em cima com moldura limpa' },
      coracao: { pontos: 16, motivo: 'O topo arredondado suaviza a testa larga' },
      diamante: { pontos: 16, motivo: 'O volume no topo alarga a testa estreita do diamante' },
      triangular: { pontos: 16, motivo: 'Peso no topo contrabalança a mandíbula larga' },
    },
    fios: {
      cacheado: { pontos: 22, motivo: 'O corte existe para o cacho: topo definido, lateral limpa' },
      crespo: { pontos: 18, motivo: 'Versão com esponja define o topo no fio crespo' },
    },
    incompativelCom: ['liso', 'ondulado'],
  },
  {
    id: 'slick-back',
    nome: 'Slick Back',
    manutencao: 'alta',
    comprimento: 'medio',
    formatos: {
      redondo: { pontos: 20, motivo: 'Puxado para trás, cria linhas verticais no rosto redondo' },
      oval: { pontos: 18, motivo: 'Deixa o rosto oval em evidência' },
      coracao: { pontos: 14, motivo: 'Abre a testa com intenção, assumindo o formato' },
    },
    fios: {
      liso: { pontos: 16, motivo: 'Fio liso é a matéria-prima do slick back' },
      ondulado: { pontos: 6, motivo: 'A onda segura o penteado com menos produto' },
      cacheado: { pontos: -12, alerta: 'Só se mantém com produto pesado todos os dias' },
    },
    incompativelCom: ['crespo'],
    linhas: {
      'entradas-marcadas': { pontos: -8, motivo: 'Puxar para trás expõe as entradas marcadas' },
    },
  },
  {
    id: 'caesar',
    nome: 'Caesar',
    manutencao: 'baixa',
    comprimento: 'curto',
    formatos: {
      retangular: { pontos: 24, motivo: 'A franja curta reta encurta o rosto comprido' },
      coracao: { pontos: 18, motivo: 'Reduz a testa do rosto coração sem esconder' },
      oval: { pontos: 16, motivo: 'Corte baixo e prático para o rosto oval' },
    },
    fios: {
      liso: { pontos: 10, motivo: 'A franja reta do Caesar vive bem no fio liso' },
      ondulado: { pontos: 10, motivo: 'Textura curta esconde a onda rebelde' },
      cacheado: { pontos: 10, motivo: 'O cacho curto preenche o corte uniforme' },
      crespo: { pontos: 8, motivo: 'Versão baixa funciona com o desenho do crespo' },
    },
    linhas: { 'entradas-leves': { pontos: 10, motivo: 'A franja curta disfarça o início das entradas' } },
  },
  {
    id: 'undercut-solto',
    nome: 'Undercut com Topo Solto',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      diamante: { pontos: 22, motivo: 'O contraste lateral valoriza as maçãs do rosto diamante' },
      oval: { pontos: 18, motivo: 'O topo solto cai bem na proporção oval' },
      triangular: { pontos: 20, motivo: 'Peso no topo contrabalança a mandíbula larga' },
    },
    fios: {
      ondulado: { pontos: 16, motivo: 'A onda solta é o ponto do undercut despojado' },
      liso: { pontos: 10, motivo: 'Topo liso solto pede pouco produto' },
      cacheado: { pontos: 12, motivo: 'O cacho solto no topo faz o contraste sozinho' },
      crespo: { pontos: 4 },
    },
    densidades: { baixa: { pontos: -4, motivo: 'Topo ralo entrega menos contraste' } },
  },
  {
    id: 'pixie',
    nome: 'Pixie',
    manutencao: 'media',
    comprimento: 'curto',
    formatos: {
      oval: { pontos: 26, motivo: 'A moldura curta valoriza as proporções do rosto oval' },
      coracao: { pontos: 24, motivo: 'Volume no topo com nuca limpa equilibra a testa' },
      diamante: { pontos: 20, motivo: 'Abre o rosto e mostra as maçãs' },
      redondo: { pontos: 8, motivo: 'Pede altura no topo para alongar o rosto redondo' },
    },
    fios: {
      liso: { pontos: 14, motivo: 'Pixie liso desenha o contorno com precisão' },
      ondulado: { pontos: 14, motivo: 'A textura natural dá o movimento do pixie' },
      cacheado: { pontos: 12, motivo: 'Pixie cacheado é volume com forma' },
      crespo: { pontos: 10, motivo: 'A versão crespa curtinha mantém o desenho' },
    },
    densidades: { baixa: { pontos: 6, motivo: 'Curto e leve funciona bem em densidade baixa' } },
  },
  {
    id: 'bob-classico',
    nome: 'Bob Clássico',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      retangular: { pontos: 26, motivo: 'A linha na altura da mandíbula encurta o rosto' },
      oval: { pontos: 22, motivo: 'O bob emoldura o oval sem esforço' },
      coracao: { pontos: 18, motivo: 'Preenche a lateral e equilibra o queixo fino' },
      quadrado: { pontos: -8, motivo: 'A linha reta na mandíbula marca ainda mais os ângulos' },
    },
    fios: {
      liso: { pontos: 16, motivo: 'A linha precisa do bob pede fio liso' },
      ondulado: { pontos: 10, motivo: 'A onda dá um bob mais solto' },
      cacheado: { pontos: 4 },
      crespo: { pontos: -6, alerta: 'A linha reta do bob exige finalização constante no crespo' },
    },
  },
  {
    id: 'long-bob',
    nome: 'Long Bob',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      redondo: { pontos: 24, motivo: 'O comprimento abaixo do queixo alonga o rosto redondo' },
      quadrado: { pontos: 24, motivo: 'Passa dos ângulos e suaviza a mandíbula marcada' },
      oval: { pontos: 20, motivo: 'Comprimento versátil para o rosto oval' },
      coracao: { pontos: 20, motivo: 'Equilibra a testa com movimento na altura do queixo' },
    },
    fios: {
      ondulado: { pontos: 16, motivo: 'Ondas são o ponto forte do long bob' },
      liso: { pontos: 14, motivo: 'Liso e polido, o long bob vira linha' },
      cacheado: { pontos: 8, motivo: 'Cacho no long bob pede corte a seco' },
      crespo: { pontos: 2 },
    },
  },
  {
    id: 'camadas-longas',
    nome: 'Camadas Longas',
    manutencao: 'media',
    comprimento: 'longo',
    formatos: {
      oval: { pontos: 22, motivo: 'Camadas longas acompanham a proporção do oval' },
      redondo: { pontos: 20, motivo: 'O comprimento alonga o rosto redondo' },
      retangular: { pontos: 18, motivo: 'As camadas tiram peso e devolvem largura' },
      diamante: { pontos: 18, motivo: 'Movimento nas pontas suaviza as maçãs salientes' },
      quadrado: { pontos: 16, motivo: 'O comprimento passa da mandíbula e suaviza os ângulos' },
    },
    fios: {
      ondulado: { pontos: 18, motivo: 'Camadas acordam a onda natural' },
      cacheado: { pontos: 16, motivo: 'Camadas organizam o volume do cacho longo' },
      liso: { pontos: 12, motivo: 'No liso, as camadas criam o movimento' },
      crespo: { pontos: 8, motivo: 'Camadas dão forma ao crespo longo' },
    },
    densidades: { alta: { pontos: 8, motivo: 'Densidade alta sustenta o comprimento' } },
  },
  {
    id: 'corte-reto-longo',
    nome: 'Corte Reto Longo',
    manutencao: 'baixa',
    comprimento: 'longo',
    formatos: {
      oval: { pontos: 20, motivo: 'O reto longo deixa o oval em evidência' },
      redondo: { pontos: 16, motivo: 'O peso vertical alonga o rosto redondo' },
      coracao: { pontos: 14, motivo: 'Comprimento equilibra a testa mais larga' },
      quadrado: { pontos: 14, motivo: 'O peso vertical equilibra a mandíbula marcada' },
    },
    fios: {
      liso: { pontos: 18, motivo: 'O corte reto vive do fio liso' },
      ondulado: { pontos: 10, motivo: 'Com a onda, o reto vira linha viva' },
      cacheado: { pontos: -8, alerta: 'A linha reta se perde no cacho sem escova' },
    },
    incompativelCom: ['crespo'],
    densidades: { baixa: { pontos: -4, motivo: 'Pontas ralas aparecem no comprimento reto' } },
  },
  {
    id: 'shag',
    nome: 'Shag',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      retangular: { pontos: 22, motivo: 'Franja e camadas encurtam e alargam o rosto' },
      diamante: { pontos: 22, motivo: 'As camadas desarrumadas suavizam as maçãs' },
      coracao: { pontos: 20, motivo: 'A franja do shag reduz a testa' },
      oval: { pontos: 18, motivo: 'O despojado do shag cai bem no oval' },
    },
    fios: {
      ondulado: { pontos: 20, motivo: 'O shag nasceu da onda natural' },
      cacheado: { pontos: 16, motivo: 'Cacho no shag é textura em camadas' },
      liso: { pontos: 6, motivo: 'No liso, o shag pede texturização' },
      crespo: { pontos: 4 },
    },
    linhas: { 'entradas-leves': { pontos: 8, motivo: 'A franja desfiada disfarça entradas leves' } },
  },
  {
    id: 'wolf-cut',
    nome: 'Wolf Cut',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      redondo: { pontos: 20, motivo: 'Volume no topo e pontas finas alongam o rosto' },
      oval: { pontos: 18, motivo: 'O wolf cut dá atitude sem brigar com o oval' },
      quadrado: { pontos: 16, motivo: 'As pontas desfiadas quebram os ângulos' },
    },
    fios: {
      ondulado: { pontos: 18, motivo: 'A onda constrói o volume do wolf cut' },
      cacheado: { pontos: 18, motivo: 'Cacho no wolf cut é o visual completo' },
      liso: { pontos: 4, alerta: 'No liso, o wolf cut exige texturização para ter forma' },
      crespo: { pontos: 6 },
    },
  },
  {
    id: 'franja-cortina',
    nome: 'Franja Cortina',
    manutencao: 'media',
    comprimento: 'medio',
    formatos: {
      retangular: { pontos: 26, motivo: 'A cortina encurta o rosto comprido' },
      coracao: { pontos: 26, motivo: 'Emoldura e reduz a testa larga' },
      diamante: { pontos: 20, motivo: 'Suaviza a testa estreita abrindo nas laterais' },
      quadrado: { pontos: 18, motivo: 'A diagonal da cortina suaviza os ângulos' },
    },
    fios: {
      liso: { pontos: 16, motivo: 'A cortina assenta naturalmente no liso' },
      ondulado: { pontos: 16, motivo: 'A onda dá o caimento clássico da cortina' },
      cacheado: { pontos: 6, alerta: 'O cacho encolhe a cortina — pede comprimento extra' },
    },
    incompativelCom: ['crespo'],
    linhas: {
      'entradas-leves': { pontos: 10, motivo: 'A cortina disfarça entradas leves' },
      'entradas-marcadas': { pontos: 8, motivo: 'Cobre as entradas sem esconder o rosto' },
    },
  },
  {
    id: 'big-chop',
    nome: 'Big Chop',
    manutencao: 'baixa',
    comprimento: 'curto',
    formatos: {
      oval: { pontos: 22, motivo: 'O big chop põe o rosto em primeiro plano' },
      diamante: { pontos: 20, motivo: 'Mostra a estrutura das maçãs com orgulho' },
      coracao: { pontos: 16, motivo: 'Assume o formato e tira o peso da testa' },
      quadrado: { pontos: 14, motivo: 'Valoriza o desenho do maxilar' },
      triangular: { pontos: 14, motivo: 'Uniforme, equilibra a mandíbula' },
    },
    fios: {
      crespo: { pontos: 24, motivo: 'Celebra a textura natural do crespo desde o primeiro dia' },
      cacheado: { pontos: 18, motivo: 'O cacho curto define sozinho' },
    },
    incompativelCom: ['liso', 'ondulado'],
    densidades: { alta: { pontos: 8, motivo: 'Densidade alta preenche o big chop' } },
    linhas: { 'entradas-marcadas': { pontos: 8, motivo: 'Assume a linha do cabelo sem disfarce' } },
  },
];

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

const ORDEM_COMPRIMENTO: Record<Comprimento, number> = { curto: 0, medio: 1, longo: 2 };

/** Filtra pela preferência de comprimento, alargando para vizinhos se a oferta for curta. */
function candidatosPorComprimento(alvo: Perfil['comprimento']): Corte[] {
  if (!alvo || alvo === 'qualquer') return CATALOGO;
  const exatos = CATALOGO.filter((c) => c.comprimento === alvo);
  if (exatos.length >= 3) return exatos;
  const vizinhos = CATALOGO.filter(
    (c) => Math.abs(ORDEM_COMPRIMENTO[c.comprimento] - ORDEM_COMPRIMENTO[alvo]) === 1
  );
  return [...exatos, ...vizinhos];
}

export function recomendar(perfil: Perfil, limite = 5): Recomendacao[] {
  const resultado: Recomendacao[] = [];

  for (const corte of candidatosPorComprimento(perfil.comprimento)) {
    // RN04: sem química não existe — fora da lista.
    if (corte.incompativelCom?.includes(perfil.tipoFio)) continue;

    const motivos: string[] = [];
    const alertas: string[] = [];
    let score = BASE;

    const formato = corte.formatos[perfil.formato];
    if (formato) {
      score += formato.pontos;
      if (formato.pontos > 0) motivos.push(formato.motivo);
      else alertas.push(formato.motivo);
    } else {
      score += NEUTRO_FORMATO;
    }

    const fio = corte.fios[perfil.tipoFio];
    if (fio) {
      score += fio.pontos;
      if (fio.motivo) motivos.push(fio.motivo);
      if (fio.alerta) alertas.push(fio.alerta);
    }

    const dens = corte.densidades?.[perfil.densidade];
    if (dens) {
      score += dens.pontos;
      if (dens.pontos > 0) motivos.push(dens.motivo);
      else alertas.push(dens.motivo);
    }

    const linha = corte.linhas?.[perfil.linha];
    if (linha) {
      score += linha.pontos;
      if (linha.pontos > 0) motivos.push(linha.motivo);
      else alertas.push(linha.motivo);
    }

    // RN03: sem dois motivos legíveis, a recomendação não se explica — fora.
    if (motivos.length < 2) continue;

    resultado.push({
      corteId: corte.id,
      nome: corte.nome,
      // Teto em 96: score perfeito soa a propaganda, não a análise (RN05 em espírito).
      score: clamp(Math.round(score), 0, 96),
      motivos,
      alertas,
      manutencao: corte.manutencao,
      comprimento: corte.comprimento,
      versaoRegras: VERSAO_REGRAS,
    });
  }

  return resultado.sort((a, b) => b.score - a.score).slice(0, limite);
}
