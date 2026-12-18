# Pixels 3D

Abra [Pixels-3D.html](Pixels-3D.html) no Chrome ou Edge para desktop. Na página principal, a aba **Pixels 3D** abre o mesmo catálogo. A navegação antiga por `#sage/mapa` continua funcionando. O pátio ajustável, as capturas pessoais da Sage e os 28 vídeos permanecem disponíveis.

## Como treinar

Escolha o agente e o mapa. Combine lado, habilidade, região e busca. **Ver destino** alterna entre a perspectiva de partida e uma câmera voltada ao final do trajeto. O círculo no destino marca a posição esperada. O ícone de marcador salva favoritos por agente.

1. Em **Demonstração**, observe o apoio, a orientação, a configuração e o lançamento. A câmera acompanha o projétil. A demonstração não pontua.
2. Em **Guiado**, alinhe a retícula com o círculo verde. G alterna a prévia e V recoloca os pés no apoio.
3. Em **Prática**, repita sem a guia. Confira no resultado o erro em metros e graus, os ajustes, a taxa de acerto e, a partir de dois impactos, o desvio padrão das distâncias ao alvo. A barreira tem uma prévia de colocação nos modos jogáveis.
4. Em **Livre**, experimente ângulos pelo mapa. Pressione P após um impacto para salvar posição dos pés, altura, agachamento, ângulos, habilidade, configuração, destino e imagem. Complete o nome e as informações da rota. A gravação parte do instante do lançamento. Um salto ou uma corrida antes de lançar não são gravados como uma sequência de teclas.

| Comando | Ação |
| --- | --- |
| WASD, Shift, Ctrl ou X, Espaço | Deslocar, andar, agachar, pular |
| Mouse ou setas | Mirar. Se o navegador recusar a captura, arraste e use F |
| Botão esquerdo ou F | Usar. Para o arco, segure e solte na carga desejada |
| Botão direito ou C | Alternar ricochetes ou velocidade da proteção. C gira a barreira |
| Direito com movimento do mouse, Q ou E | Girar a barreira com precisão |
| Z, R, Esc | Cancelar preparo, reiniciar, pausar |
| 1, 2, P no modo livre | Selecionar habilidade e guardar a última execução |
| N | Entrar no noclip ou voltar ao jogador |
| H nas barreiras em Guiado | Ver a parede correta de fora e voltar à mesma mira, sem pontuar |
| B | Ir ao ponto de impacto e centralizar a câmera |
| WASD, Espaço, X ou Ctrl, Shift no noclip | Voar, subir, descer e acelerar |

No [treino de ataque da entrada do A na Ascent](https://murillou4.github.io/projeto-radiante/#pixels/ascent-atk-parede), olhe para a abertura com a caixa verde ao fundo. Mire no chão entre os dois cantos, a 3,77 m do apoio. Deixe a parede atravessada, sem girar. No modo **Guiado**, o verde marca o alvo e o laranja mostra sua prévia. Quando aparecer **Clique para erguer**, use o botão esquerdo ou F. Os dois blocos centrais devem fechar a entrada. H mostra o exemplo e suspende o exercício até você voltar.

Em **Guiado** e **Livre**, B permite conferir o destino antes de lançar. Em **Prática** e **Demonstração**, o destino fica disponível depois do lançamento. A câmera atravessa paredes, acompanha os pontos de ricochete e mostra a distância ao impacto. N retorna à posição e à mira do jogador. O tempo do projétil continua correndo durante a inspeção.

Em **Ajustes**, controle o som de 0 a 100%. Os efeitos sintetizados incluem preparo, disparo, voo, impacto, ativação, passos e aterrissagem. Os sons no mapa levam em conta a distância e a orientação da câmera.

Volume, ajustes de câmera e mira, favoritos, até 500 tentativas e os pixels próprios ficam no armazenamento local da origem. Arquivo local e servidor HTTP podem ter históricos diferentes. No modo livre, as gravações não contam para o placar. O histórico antigo da Sage permanece separado.

## O que foi medido

O catálogo foi calculado nos modelos fornecidos. A verificação automatizada mede se cada apoio se mantém no piso, se as configurações reproduzem a trajetória e se o impacto passa nos critérios do simulador. Os tempos e a geometria de colisão do jogo ainda precisam de validação externa.

- As quatro lições com vídeo preservam os IDs de Bind, Corrode, Sunset e Summit. Os pontos de partida foram ajustados ao volume do jogador. A classificação de lado é editorial.
- Os demais exercícios são rotas de treino produzidas por busca de posições apoiadas e trajetórias na malha. As regiões são identificadas pelos setores e pelas distâncias às referências do manifesto. O algoritmo não determina a vantagem competitiva de cada posição. Dificuldade usa inclinação, carga e configuração.
- As páginas de [spot com duas barras](https://lineupsvalorant.com/?id=280) e [choque com dois ricochetes](https://lineupsvalorant.com/?id=4901) servem de consulta externa. As imagens e as coordenadas do catálogo local são independentes desses guias.
- O [SDK indicado](https://github.com/voxgig-sdk/valorant-sdk) oferece metadados. Não foi incorporado. O treino não conecta ao cliente, não requer conta e não usa arquivos extraídos de um jogo instalado.

## Calibração

`physics.js` concentra os parâmetros em metros, segundos e graus. O jogador usa passos de 1/120 s. Projéteis usam segmentos de até 1/30 s com teste contínuo de interseção do segmento e cálculo balístico entre as amostras. O passo fixo separa a simulação da renderização. A recuperação de quadros perdidos é limitada a 250 ms por quadro.

| Parâmetros | Procedência e validação pendente |
| --- | --- |
| Flechas | Tempos, barras e ativações conforme [Recon Bolt](https://wiki.playvalorant.com/en-us/Recon_Bolt) e [Shock Bolt](https://wiki.playvalorant.com/en-us/Shock_Bolt). Velocidades e escalas seguem a classificação comunitária de [projéteis](https://wiki.playvalorant.com/en-us/Deployment_types). A gravidade de base foi derivada do gelo anterior. O ponto de emissão, a reflexão ideal e o efeito do movimento no alcance ainda precisam de medição. |
| Sage | [Barreira](https://wiki.playvalorant.com/en-us/Barrier_Orb) e [lentidão](https://wiki.playvalorant.com/en-us/Slow_Orb) orientam tempos e áreas. O gelo conserva a elevação, gravidade e perdas experimentais do projeto anterior. A colocação testa o apoio e a altura por segmento. |
| Iso | A [Centelha](https://wiki.playvalorant.com/en-us/Undercut) atravessa a geometria e a [Contingência](https://wiki.playvalorant.com/en-us/Contingency) avança em duas velocidades. A referência é o fim do deslocamento. O contorno da proteção, a adaptação ao relevo e os efeitos visuais são aproximações. |
| Locomoção | [Velocidade de corrida de referência](https://wiki.playvalorant.com/en-us/Melee). O salto, a gravidade, as acelerações e o agachamento reaproveitam parâmetros experimentais do pátio. Cápsula, degrau, caminhada, sensibilidade, altura da câmera, desaceleração e transições precisam de comparação com captura cronometrada. |
| Avaliação e animação | Tolerâncias, pose, recuo, transições, sons e efeitos são escolhas do treino. Os braços originais têm IK de dois elos e dedos com malha deformada por ossos. As ações e a locomoção usam estados procedurais combinados com interpolação temporal. |

Para calibrar, registre percursos de distância conhecida, subida e descida do salto, tempo de parada e lançamentos em cada nível de carga com 0, 1 e 2 ricochetes. Anote a posição inicial, o ângulo, o tempo até o impacto e o destino observado. Compare esses registros a uma versão fixa de `physics.js`. Regenere e teste as rotas após qualquer ajuste. A simulação não possui inimigos, dano, combate, teletransportes, cordas ou portas interativas.

## Arquivos e reprodução

A pasta `assets/worlds/` contém um pacote compacto por mapa. O jogo só pede o mapa selecionado. O carregador mantém o último mapa em memória e usa cache HTTP versionado. O mapa está em coordenadas do GLB com resolução de um milímetro. Os triângulos alimentam a colisão e o desenho. O empacotamento exclui materiais auxiliares e decorativos previstos em `tools/pack.cjs`.

Os GLBs entregues referenciam texturas por índices sem fornecer imagens ou URIs. A aplicação usa as cores dos materiais e texturas procedurais. Para substituir a aparência por texturas autorais exatas, forneça versões dos mesmos `maps/<mapa>/<nível>.glb` com `images`, `textures`, UVs e imagens de cor, normal e propriedades de superfície vinculadas. Os nomes dos níveis ficam em `manifest.json`. Não há nomes originais de arquivos de imagem no pacote. O empacotador precisará passar a incluir essas imagens e os UVs.

O navegador usa Three.js r160 já presente e [three-mesh-bvh 0.7.8](https://github.com/gkjohnson/three-mesh-bvh/tree/v0.7.8), ambos MIT. Consulte `assets/three-LICENSE.txt` e `assets/bvh-LICENSE.txt`. O UMD de BVH aponta para o Three local nos testes Node. A declaração do autor dos mapas foi copiada para `assets/worlds/AUTHOR.txt`.

### Manutenção

A aplicação estática já tem os pacotes preparados. Para regenerá-los use Node 20 ou superior. Os dois primeiros comandos aceitam um caminho alternativo para a pasta dos mapas. O padrão é a pasta Downloads/maps do usuário. Os testes de navegador e a geração de prévias requerem Chrome e Playwright disponível pelo Node ou pela variável de ambiente `PLAYWRIGHT` com o caminho do módulo.

```powershell
node tools/pack.cjs
node tools/drills.cjs
node tools/previews.cjs
node --test core.test.cjs practice.test.cjs world.test.cjs
node tools/browser.cjs
node tools/browser.cjs --file
```

`tools/drills.cjs` transforma os pontos locais em coordenadas de cena e confere o apoio com `collision.json` e `spawn_exclude.json`. Os setores complementares usam `tools/anchors.cjs`. O arquivo `lineups.js` é gerado. A curadoria antiga fica em `tools/legacy.cjs`. A publicação inclui os pacotes compactados autorizados e as prévias. Os originais e os arquivos de trabalho ficam na cópia privada.
