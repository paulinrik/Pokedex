# Pokédex Checklist

Marque os Pokémon que você já capturou, entre os 1025 da Pokédex Nacional.

**Abrir no navegador:** https://paulinrik.github.io/Pokedex/

## Baixar e instalar

### Android (7.0 ou mais novo)

Versão atual do APK: **2.5** (correções na ficha, nas estatísticas, no tema claro/escuro e no uso sem internet).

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

Escolha o jogo em **Ajustes → Pokédex**. Cada jogo tem sua própria lista:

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

Desinstalar o app ou limpar os dados apaga as listas, então guarde um código como backup. Os locais de captura vêm do PokeAPI e podem estar incompletos; Brilliant Diamond/Shining Pearl, Legends e Scarlet/Violet ainda não têm esses dados.

## Novidades

Veja as [notas de atualização](CHANGELOG.md).

## Para desenvolver

Os códigos dos instaladores estão em [`instalar/fontes`](instalar/fontes). O instalador do Windows abre o site publicado. O APK leva uma cópia do app, então precisa ser gerado de novo a cada mudança (`instalar/fontes/android/build.sh`).

## Créditos

Dados e sprites: projeto [PokeAPI](https://github.com/PokeAPI). Pokémon é marca da Nintendo, Game Freak e The Pokémon Company. Este é um projeto de fã, sem fins comerciais.
