# Projeto Radiante

[**Abrir o treino**](https://murillou4.github.io/projeto-radiante/)

Um treino cíclico de VALORANT em português, do Diamante ao Radiante, com o Ascendente como primeiro marco. O objetivo é descobrir que parte da prática aparece em situações de partida. Cada ciclo trabalha um único foco e termina com um ajuste. O elo é uma meta pessoal, sem garantia de resultado.

## Pixels 3D

[Abrir o treino no navegador](https://murillou4.github.io/projeto-radiante/#pixels). Durante o treino, **N** alterna entre jogador e câmera livre e **B** centraliza o impacto. O volume fica em **Ajustes**.

Abra [Pixels-3D.html](Pixels-3D.html) na cópia local ou escolha **Pixels 3D** no menu. O catálogo permite filtrar Sova, Sage e Iso por mapa, lado, habilidade e região. Os 13 mapas são carregados sob demanda. Cada exercício inclui a posição de origem, uma prévia do destino, demonstração, guia e prática avaliada. No modo livre, P grava um pixel após o impacto.

As trajetórias são referências do simulador. A confirmação no jogo continua pendente. Veja [controles, fontes, calibração e testes](TREINO-3D.md).

## Primeira volta

1. Confira o conforto da mão. Com dor, interrompa a atividade e use a alternativa de calls com replay.
2. Escolha a cobertura e quem consegue trocar. No contato, lembre só de “vejo a cabeça”.
3. Alterne cinco alvos no estande. Atire direto se a mira estiver alinhada ou faça um ajuste curto se estiver fora.
4. Observe o mesmo comportamento em cinco contatos comparáveis no mata-mata, independentemente da eliminação.
5. Leve a dica para a ranked quando quiser jogar. O guia tem exemplos de Sage, Iso e Sova.
6. Revise três contatos de uma partida, incluindo um ganho quando possível. Se não houver amostra completa, deixe o campo sem pontuação.
7. Registre a mão à parte, reveja o ajuste sugerido e só recomece quando estiver confortável.

## Como funciona

A regra de treino pede pelo menos 4 de 5 execuções no mata-mata e 2 de 3 na ranked em duas voltas consecutivas do mesmo foco e nível para aumentar a dificuldade. Se só o mata-mata correr bem, o próximo treino troca a repetição por um ensaio de primeiro contato com cobertura e apoio. Os cortes são heurísticas do projeto. Uma sessão isolada não identifica uma causa.

A aba **Evolução** permite registrar a resposta da mão na manhã seguinte e exportar o histórico em JSON. O fortalecimento é separado do aquecimento. Dor recorrente merece avaliação profissional antes de exercícios com resistência. O menu **Método e fontes** reúne as referências sobre atenção, pressão, treino de jogadores profissionais e saúde.

## Dados e vídeos

As configurações iniciais são editáveis. Histórico, preferências e favoritos ficam em `localStorage` no navegador e endereço em uso. Não há conta, coleta de partidas, servidor de dados ou sincronização. Limpar os dados do site apaga os registros. O arquivo exportado pode conter anotações pessoais e deve ficar fora do repositório.

A biblioteca mostra as duas playlists com a ordem e os títulos originais conferidos no YouTube. Os 15 vídeos ficam separados em [Projeto Ascendente](https://murillou4.github.io/projeto-radiante/#biblioteca/ascendente) e [Mão do mouse](https://murillou4.github.io/projeto-radiante/#biblioteca/mao). A busca aceita títulos, apelidos do treino, canais e URLs de vídeos. A coleção é mantida manualmente, sem acesso às playlists privadas dos visitantes. As capas vêm do YouTube e o player de privacidade aprimorada só é criado ao selecionar um vídeo. O vídeo de Shotty abre no YouTube porque o canal desativou a incorporação. Os tempos nas capas indicam o início do trecho sugerido.

## Desenvolvimento

Site estático, sem etapa de compilação. Sirva a raiz por HTTP para que o reprodutor do YouTube receba uma origem válida. Por exemplo, com Python instalado, execute `python -m http.server 8000` e abra [localhost](http://localhost:8000). Com Node.js 20 ou superior, rode `node --test core.test.cjs practice.test.cjs world.test.cjs` para conferir as regras de progressão, a movimentação e as trajetórias.

- `core.js` contém as decisões do próximo ciclo.
- `content.js` reúne vídeos, exercícios, agentes e referências.
- `app.js`, `training.js` e `events.js` cuidam das páginas, fichas e interações.
- `assets/` contém a ilustração gerada para o projeto e as fontes Inter e Space Grotesk, acompanhadas das licenças OFL.

Projeto independente de fãs, sem vínculo ou patrocínio da Riot Games. VALORANT e seus personagens pertencem à Riot Games. Os vídeos são dos respectivos criadores.
