# Pokédex Checklist

[English version](README.en.md)

[![Testes](https://github.com/paulinrik/Pokedex/actions/workflows/testes.yml/badge.svg)](https://github.com/paulinrik/Pokedex/actions/workflows/testes.yml)

Um checklist para completar a Pokédex dos seus jogos, versão por versão. Grátis, sem cadastro e sem anúncios. Use o botão **EN** no topo para alternar entre português e inglês (o app começa no idioma do aparelho).

### [▶ Abrir o app no navegador](https://paulinrik.github.io/Pokedex/) · [Baixar para Android](https://github.com/paulinrik/Pokedex/raw/main/instalar/Pokedex.apk)

| Lista do jogo | Ficha | Escolha do jogo | Estatísticas |
|---|---|---|---|
| ![Lista de Pokémon](docs/tela-lista.png) | ![Ficha do Pokémon](docs/tela-ficha.png) | ![Cartões dos jogos](docs/tela-jogos.png) | ![Estatísticas](docs/tela-estatisticas.png) |

- Pokédex regional ou National de cada jogo, de Red/Blue a Legends: Z-A.
- Só os Pokémon que dá para obter na sua versão, sem troca, ou as versões juntas para living dex.
- Locais registrados (nos jogos com dados), como evolui e lista shiny separada.
- Estatísticas, backup entre aparelhos e uso sem internet no Android.

## Baixar e instalar

Todas as versões ficam em [Releases](https://github.com/paulinrik/Pokedex/releases).

### Android (7.0 ou mais novo)

Versão atual do APK: **2.7** (português e inglês, e locais com método e nível de encontro).

1. No celular, baixe o [Pokedex.apk](https://github.com/paulinrik/Pokedex/raw/main/instalar/Pokedex.apk).
2. Toque no arquivo baixado.
3. Se o Android pedir, permita que o navegador instale apps desconhecidos.
4. Toque em **Instalar** e abra o app **Pokédex**.

O app Android **funciona sem internet**: ele leva as telas e as imagens dentro do APK. Para receber novidades, baixe o APK novo e instale por cima, **sem desinstalar**, para não perder as listas.

### Windows (10 ou 11)

1. Baixe o [Pokedex-Instalar.exe](https://github.com/paulinrik/Pokedex/raw/main/instalar/Pokedex-Instalar.exe).
2. Abra o arquivo. Como ele não tem assinatura digital, o Windows pode exibir um aviso: clique em **Mais informações → Executar assim mesmo**.
3. Use o atalho **Pokédex** da área de trabalho ou do menu Iniciar.

O app abre em uma janela própria, usando o Microsoft Edge. Para remover, vá em **Configurações → Aplicativos** do Windows.

### Sem arquivo (iPhone, Mac, Linux ou qualquer aparelho)

Abra o endereço acima e use a opção do navegador:

- **Chrome no Android:** menu ⋮ → **Adicionar à tela inicial** ou **Instalar app**.
- **Chrome ou Edge no computador:** ícone de instalar na barra de endereço.
- **Safari no iPhone:** Compartilhar → **Adicionar à Tela de Início**.

## Como usar

- **Marcar:** toque em um Pokémon. Toque de novo para desmarcar.
- **Desfazer:** depois de um toque sem querer, use o botão **Desfazer** que aparece na tela.
- **Todos / Faltando / Capturados:** escolha o que aparece na lista, pelas abas de baixo.
- **Busca e filtros:** por nome, geração e tipo.
- **✨ Shiny:** troca para os sprites brilhantes, com uma lista separada.
- **Detalhes:** toque no **i** (ou segure no cartão) para ver imagem grande, tipos, evoluções e onde capturar no jogo escolhido.

### Estatísticas

Em **Ajustes → Estatísticas**, escolha a Pokédex (e a versão) para ver:

- capturados, faltando e porcentagem;
- capturas por dia, semana, mês e ano;
- primeira e última captura, dias até completar, média, recorde, sequências e previsão pelo ritmo dos últimos 30 dias;
- progresso por geração e por tipo;
- Pokédex completas e as mais perto de completar.

As datas passaram a ser guardadas na versão 2.3. O que foi marcado antes conta no total, mas não nos períodos. As listas são por jogo: o que você marca em uma versão também conta na outra, se existir nela.

### Listas por jogo

Escolha o jogo em **Trocar jogo**, no topo da tela (ou em **Ajustes → Pokédex**). Cada jogo tem sua própria lista:

- **Uma versão** (ex.: Omega Ruby): mostra só os Pokémon que dá para obter nela, sem troca.
- **Ambos / Todos:** mostra todos os Pokémon do jogo. Útil para living dex.
- **National completa:** soma todos os jogos.

As versões de um jogo compartilham a mesma lista: o que você marca em uma aparece em **Ambos**, e vice-versa. Desmarcar na **National completa** remove também dos jogos (o app pergunta antes).

### Ajustes

| Opção | O que faz |
|---|---|
| Esconder capturados | Tira da aba Todos o que você já tem |
| Linha evolutiva | A busca mostra a família inteira |
| Como evolui | Mostra no Pokémon evoluído como obtê-lo |
| Progresso por geração | Progresso de cada geração; toque em uma para filtrar |
| Animação / Vibração | Efeitos ao marcar (vibração não funciona no iPhone) |
| Sem captura atual / Míticos | Mostra ou esconde esses Pokémon |

## Levar para outro aparelho

As listas ficam salvas só no aparelho. O app Android e o navegador são **separados**.

Vá em **Ajustes → Transferir para outro aparelho**, toque em **Copiar meu código**, cole no outro e escolha **Juntar** ou **Substituir**. O código leva todas as listas e as datas das capturas.

Desinstalar o app ou limpar os dados apaga as listas, então guarde um código como backup.

### Limites dos dados de encontro

A ficha chama essa seção **Locais registrados** porque um local não garante que o Pokémon apareça como encontro selvagem. Cada local mostra o método (grama, surf, presente, horda, raid etc.) e o nível, mas não horário, estação, clima, taxa ou outras condições. A lista pode incluir presentes e encontros especiais, e está incompleta. Ela cobre os jogos até Sword/Shield; Brilliant Diamond/Shining Pearl, Legends: Arceus, Scarlet/Violet e Legends: Z-A ainda não têm esses dados.

Há lacunas conhecidas no PokeAPI para [trocas dentro do jogo](https://github.com/PokeAPI/pokeapi/issues/1451), [enxames em Ruby/Sapphire/Emerald](https://github.com/PokeAPI/pokeapi/issues/1471), [Pokéwalker em HeartGold/SoulSilver](https://github.com/PokeAPI/pokeapi/issues/1458), [pesca, surf e mergulho em Omega Ruby/Alpha Sapphire](https://github.com/PokeAPI/pokeapi/issues/1456) e [encontros especiais em X/Y, Sun/Moon e Ultra Sun/Ultra Moon](https://github.com/PokeAPI/pokeapi/issues/1454). Para confirmar o método, consulte a [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Main_Page) ou os guias por área da [Serebii](https://www.serebii.net/pokearth/). Por exemplo, os iniciais de Sword/Shield são presentes em Postwick, não encontros selvagens da Route 1 ([presentes](https://www.serebii.net/swordshield/gift.shtml), [Route 1](https://www.serebii.net/pokearth/galar/route1.shtml)).

## Compatibilidade

- **Navegador:** Chrome ou Edge 111+, Safari 16.2+ ou Firefox 113+.
- **App Android:** Android 7.0+, com o **Android System WebView** atualizado (Play Store).

## Encontrou um erro?

Os dados de exclusivos e locais podem ter falhas. [Abra um aviso](https://github.com/paulinrik/Pokedex/issues) dizendo o jogo, a versão e o Pokémon.

## Novidades

Veja as [notas de atualização](CHANGELOG.md).

## Para desenvolver

HTML, CSS e JavaScript puros, sem etapa de compilação. Para rodar no computador: `python3 -m http.server` na pasta do projeto.

Testes (rodam também no GitHub a cada envio):

```sh
npm install
npx playwright install chromium
npm test
```

| Arquivo | Conteúdo |
|---|---|
| `app.js`, `estatisticas.js` | Funcionamento do app |
| `i18n.js` | Idioma (português e inglês) |
| `data.js`, `pokemon.js`, `tipos.js`, `evolucoes.js` | Dados gerados a partir do PokeAPI |
| `exclusivos.js` | Pokémon que não dá para obter em cada versão (Serebii e outros, conferido em dez/2026) |
| `locais.json` | Locais por jogo e versão, com método e nível (PokeAPI) |
| `SEM_CAPTURA`, no `app.js` | Pokémon sem forma atual de obter (Bulbapedia, dez/2026); revisar quando houver evento novo |

Os códigos dos instaladores estão em [`instalar/fontes`](instalar/fontes). O instalador do Windows abre o site publicado. O APK leva uma cópia do app, então precisa ser gerado de novo a cada mudança (`instalar/fontes/android/build.sh`).

## Licença e escopo

O código original deste projeto está sob a [licença MIT](LICENSE). A licença não cobre nomes, personagens, artes, sprites ou marcas de Pokémon, que continuam pertencendo aos respectivos titulares. Materiais de terceiros mantêm seus próprios termos.

## Créditos

Dados e sprites: projeto [PokeAPI](https://github.com/PokeAPI). Pokémon é marca da Nintendo, Game Freak e The Pokémon Company. Este é um projeto de fã, sem fins comerciais.
