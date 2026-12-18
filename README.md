# Breviário

Liturgia diária e Liturgia das Horas com a estética de um missal romano
aberto sobre um damasco na cor litúrgica do dia:
papel creme, rubricas em vermelho, capitulares iluminadas e molduras de filete
duplo como as sacras de altar.

## Páginas

| Endereço | Conteúdo |
| --- | --- |
| `/` | Liturgia diária: antífonas, orações, leituras, salmo e evangelho da Missa |
| `/missa` | Ordinário da Missa com o próprio do dia (dos Ritos Iniciais à bênção final; com `?ordinario=1`, só o Ordinário, sem leituras nem orações do dia; com o Cânon Romano e as Orações Eucarísticas II e III inteiros; a Missa inteira em português ou latim, com as rubricas, as leituras e as orações do dia sempre em português) |
| `/liturgia?hora=…` | Liturgia das Horas: `invitatorio`, `laudes`, `vesperas`, `completas` |

Todas aceitam `?data=AAAA-MM-DD`. No Invitatório, `?salmo=94s|23s|66s|99s`
escolhe o salmo. Sem `hora`, abre a hora adequada ao horário de Brasília.
As Completas trazem o Exame de Consciência, o Ato Penitencial e os demais
textos complementares (abrem numa janela; sem JavaScript, no apêndice).
Em `/missa`, o Glória aparece ou não conforme o dia (solenidades, festas,
oitavas e domingos fora do Advento e da Quaresma), e o Creio aos domingos e solenidades. As rubricas são só as
oficiais do Missal Romano (3ª edição típica, tradução CNBB); a indicação
"Hoje:" é do site, em estilo distinto.
No Cânon, o *Communicantes* e o *Hanc igitur* mudam sozinhos conforme o dia
(Natal e oitava, Epifania, Oitava da Páscoa, Ascensão, Pentecostes e, em
português, o próprio dos domingos). O latim segue o Missale Romanum (2002) e
o português, o Missal Romano da CNBB (2023), com as aclamações da assembleia.

## Fontes

- Liturgia diária: <https://liturgia.up.railway.app/>
- Liturgia das Horas: JSON do [Lírio Católico](https://www.liriocatolico.com.br/liturgia_horas/)
  (direto; se falhar, pelo proxy `r.jina.ai`)

As respostas ficam 6 h em cache na memória do servidor.

Os evangelistas (`public/evangelistas/`) são recortes de uma foto de vitral de acervo público.

A iluminura do Cânon (`public/canon/`) é *A Crucifixão*, folha iluminada de um missal da Boêmia ou Silésia (c. 1480), do [Cleveland Museum of Art](https://www.clevelandart.org/art/1949.205), em domínio público (CC0). As faixas do título e a barra de folhagem da margem são recortes do Missal Caporali, fol. 186 (Bartolomeo Caporali, Perúgia, 1469, [2006.154.186.a](https://www.clevelandart.org/art/2006.154.186.a)). A consagração é montada como uma sacra de altar, com um tríptico sobre o sacrifício de Cristo e a Eucaristia: *A Missa de São Gregório*, de Hans Baldung (Estrasburgo, 1511, [1952.112](https://www.clevelandart.org/art/1952.112)), *A Trindade*, de Laurent Girardin, em que o Pai oferece o Filho crucificado (Lyon, c. 1460, [1960.79](https://www.clevelandart.org/art/1960.79)) e *A Última Ceia*, medalhão de esmalte francês com o cálice no centro da mesa (fim do séc. XV, [1979.5](https://www.clevelandart.org/art/1979.5)); a doxologia, com a inicial P de «Per omnia sæcula sæculorum» de um missal da catedral de Beauvais, em que um sacerdote celebra a Missa (c. 1300, [1982.141](https://www.clevelandart.org/art/1982.141)); e o «Eis o Cordeiro de Deus», com o Cordeiro do Apocalipse ao pé da cruz do Alfa e do Ômega, de uma folha de Beato de Liébana (Espanha, c. 1180), do [Metropolitan Museum of Art](https://www.metmuseum.org/art/collection/search/466190), também em domínio público (CC0) — as demais, do Cleveland Museum of Art, CC0. O texto do Cânon usa as fontes IM Fell (tipos de chumbo do séc. XVII, digitalizados por Igino Marini); as capitulares são iniciais em quadro, à maneira dos missais italianos do séc. XV (capital romana dourada em Cinzel sobre fundo vermelho ou azul com filigrana branca), e as palavras da consagração, em Libre Caslon.

## Estrutura

```
server.js            rotas Express (exporta o app para a Vercel)
src/fontes.js        busca, cache e higienização dos textos
src/util.js          datas (fuso de Brasília), escape e cor litúrgica
src/views/           layout, liturgia diária, Ordinário da Missa, Liturgia das Horas e ornamentos (SVG)
public/missal.css    todo o visual
public/missal.js     data, setas ←/→, tamanho do texto e janela de anexos
```

## Rodar localmente

```bash
npm install
npm start   # http://localhost:3000
```
