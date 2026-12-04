/* CSS property tables for DIW Unit 02 (English). */
(() => {
const C = x => `<code>${x}</code>`;

const familias = [
  {"id":"caja","titulo":"Box and spacing"},
  {"id":"dimensiones","titulo":"Sizing and fitting"},
  {"id":"desbordamiento","titulo":"Overflow"},
  {"id":"color","titulo":"Color and transparency"},
  {"id":"fondos","titulo":"Backgrounds"},
  {"id":"bordes","titulo":"Borders, outlines and shadows"},
  {"id":"tipografia","titulo":"Typography"},
  {"id":"texto","titulo":"Text"},
  {"id":"flujo","titulo":"Flow, visibility and floats"},
  {"id":"posicion","titulo":"Positioning"}
];
const propiedades = [
  {"n":"container","f":"dimensiones","nivel":"ampliada","sec":"medidas","c":"Names a query container and sets the types of queries it supports.","v":"Name and optionally a bar followed by the container type.","i":"<code>none / normal</code>","h":false,"e":"container: catalogo / inline-size;"},
  {"n":"padding","f":"caja","nivel":"basica","sec":"caja-tamano","c":"Space between the content and the border on all four sides.","v":"From one to four values: length or percentage; does not support negatives","i":"0","h":false,"e":"padding: 1rem 2rem;","ab":"shorthand-espacios"},
  {"n":["padding-top","padding-right","padding-bottom","padding-left"],"f":"caja","nivel":"basica","sec":"caja-tamano","c":"Padding on one physical side: top, right, bottom or left.","v":"length or percentage","i":"0","h":false,"e":"padding-left: 1rem;"},
  {"n":"margin","f":"caja","nivel":"basica","sec":"caja-tamano","c":"Outer space that separates the box from its neighbors, on all four sides.","v":"From one to four values: length, percentage or <code>auto</code>; admits negatives","i":"0","h":false,"e":"margin: 0 auto;","ab":"shorthand-espacios"},
  {"n":["margin-top","margin-right","margin-bottom","margin-left"],"f":"caja","nivel":"basica","sec":"caja-tamano","c":"Single-sided margin.","v":"length, percentage or <code>auto</code>","i":"0","h":false,"e":"margin-bottom: 1.5rem;"},
  {"n":["padding-inline","padding-block"],"f":"caja","nivel":"basica","sec":"caja-tamano","c":"Padding at both ends of a logical axis: the inline axis or the block axis. In horizontal writing, the inline axis runs left to right or right to left, and the block axis runs top to bottom.","v":"One or two values: beginning and end","i":"0","h":false,"e":"padding-inline: 2rem;"},
  {"n":["margin-inline","margin-block"],"f":"caja","nivel":"basica","sec":"caja-tamano","c":"Margin at both ends of a logical axis. <code>margin-inline: auto</code> centers a block with a constrained width.","v":"One or two values: beginning and end; they admit <code>auto</code>","i":"0","h":false,"e":"margin-inline: auto;"},
  {"n":["padding-inline-start","padding-inline-end","padding-block-start","padding-block-end"],"f":"caja","nivel":"ampliada","sec":"caja-tamano","c":"Padding at one logical edge. <code>padding-inline-start</code> is on the left in English and on the right in Arabic.","v":"length or percentage","i":"0","h":false,"e":"padding-inline-start: 1rem;"},
  {"n":["margin-inline-start","margin-inline-end","margin-block-start","margin-block-end"],"f":"caja","nivel":"ampliada","sec":"caja-tamano","c":"Margin at one logical edge. In horizontal writing, <code>margin-block-end</code> is the bottom margin.","v":"length, percentage or <code>auto</code>","i":"0","h":false,"e":"margin-block-end: 1rem;"},
  {"n":"box-sizing","f":"caja","nivel":"basica","sec":"caja-tamano","c":"Determines whether the declared width and height include only the content or also the padding and border.","v":"<code>content-box</code>, <code>border-box</code>","i":"<code>content-box</code>","h":false,"e":"box-sizing: border-box;"},
  {"n":"width","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Width of the box, subject to minimum and maximum limits.","v":"<code>auto</code>, length, percentage, <code>fit-content</code>","i":"<code>auto</code>","h":false,"e":"width: 80%;"},
  {"n":"height","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Height of the box.","v":"<code>auto</code>, length, percentage","i":"<code>auto</code>","h":false,"e":"height: auto;"},
  {"n":"min-width","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Minimum width: the box is not narrowed below.","v":"<code>auto</code>, length, percentage","i":"<code>auto</code>","h":false,"e":"min-width: 16rem;"},
  {"n":"min-height","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Minimum height: the box can grow with its contents.","v":"<code>auto</code>, length, percentage","i":"<code>auto</code>","h":false,"e":"min-height: 12rem;"},
  {"n":"max-width","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Maximum width.","v":"<code>none</code>, length, percentage","i":"<code>none</code>","h":false,"e":"max-width: 65ch;"},
  {"n":"max-height","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Maximum height; the excess content may overflow.","v":"<code>none</code>, length, percentage","i":"<code>none</code>","h":false,"e":"max-height: 30rem;"},
  {"n":"aspect-ratio","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Preferred ratio of width to height. At least one dimension must be automatic for the ratio to affect sizing.","v":"<code>auto</code>, a proportion as <code>16 / 9</code> or a number","i":"<code>auto</code>","h":false,"e":"aspect-ratio: 16 / 9;"},
  {"n":"object-fit","f":"dimensiones","nivel":"basica","sec":"caja-dimensiones","c":"Controls how an image or video fits its box: it can stretch, crop to fill, or scale to fit.","v":"<code>fill</code>, <code>cover</code>, <code>contain</code>, <code>none</code>, <code>scale-down</code>","i":"<code>fill</code>","h":false,"e":"object-fit: cover;"},
  {"n":"object-position","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Positions the image or video within its box.","v":"Keywords, length or percentage, as in <code>background-position</code>","i":"<code>50% 50%</code>","h":false,"e":"object-position: center top;"},
  {"n":"inline-size","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Size on the text axis; in horizontal writing equals width.","v":"Those of <code>width</code>","i":"<code>auto</code>","h":false,"e":"inline-size: 100%;"},
  {"n":"block-size","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Size on the axis perpendicular to the text; in horizontal writing equals the height.","v":"Those of <code>height</code>","i":"<code>auto</code>","h":false,"e":"block-size: auto;"},
  {"n":"min-inline-size","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Minimum on the text axis; in horizontal writing, minimum width.","v":"Those of <code>min-width</code>","i":"<code>auto</code>","h":false,"e":"min-inline-size: 16rem;"},
  {"n":"max-inline-size","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Maximum on the text axis; in horizontal writing, maximum width.","v":"Those of <code>max-width</code>","i":"<code>none</code>","h":false,"e":"max-inline-size: 65ch;"},
  {"n":"min-block-size","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Minimum on the axis perpendicular to the text; in horizontal writing, minimum height.","v":"Those of <code>min-height</code>","i":"<code>auto</code>","h":false,"e":"min-block-size: 12rem;"},
  {"n":"max-block-size","f":"dimensiones","nivel":"ampliada","sec":"caja-dimensiones","c":"Maximum on the axis perpendicular to the text; in horizontal writing, maximum height.","v":"Those of <code>max-height</code>","i":"<code>none</code>","h":false,"e":"max-block-size: 30rem;"},
  {"n":"writing-mode","f":"dimensiones","nivel":"ampliada","sec":"caja-tamano","c":"Sets the orientation of lines and the direction in which they stack. For horizontal Arabic text, keep <code>horizontal-tb</code> and set <code>dir=\"rtl\"</code> in HTML, as in <code>&lt;p lang=\"ar\" dir=\"rtl\"&gt;مرحبا&lt;/p&gt;</code>.","v":"<code>horizontal-tb</code>: horizontal lines stacked top to bottom.<br/><code>vertical-rl</code>: vertical lines stacked right to left.<br/><code>vertical-lr</code>: vertical lines stacked left to right.","i":"<code>horizontal-tb</code>","h":true,"e":"writing-mode: vertical-rl;"},
  {"n":"container-type","f":"dimensiones","nivel":"ampliada","sec":"medidas","c":"If the item can be used as a reference in queries and container units.","v":"<code>normal</code>, <code>inline-size</code>, <code>size</code>","i":"<code>normal</code>","h":false,"e":"container-type: inline-size;"},
  {"n":"overflow","f":"desbordamiento","nivel":"basica","sec":"caja-overflow","c":"Overflow on both axes.","v":"One or two of: <code>visible</code>, <code>hidden</code>, <code>clip</code>, <code>scroll</code>, <code>auto</code>","i":"<code>visible</code>","h":false,"e":"overflow: hidden auto;","ab":"shorthand-overflow"},
  {"n":"overflow-x","f":"desbordamiento","nivel":"basica","sec":"caja-overflow","c":"Horizontal overflow.","v":"The values of <code>overflow</code>","i":"<code>visible</code>","h":false,"e":"overflow-x: auto;"},
  {"n":"overflow-y","f":"desbordamiento","nivel":"basica","sec":"caja-overflow","c":"Vertical overflow.","v":"The values of <code>overflow</code>","i":"<code>visible</code>","h":false,"e":"overflow-y: auto;"},
  {"n":["overflow-inline","overflow-block"],"f":"desbordamiento","nivel":"ampliada","sec":"caja-overflow","c":"Overflow along the inline or block axis. In horizontal writing these correspond to <code>overflow-x</code> and <code>overflow-y</code>.","v":"The values of <code>overflow</code>","i":"<code>visible</code>","h":false,"e":"overflow-block: auto;"},
  {"n":"overflow-clip-margin","f":"desbordamiento","nivel":"ampliada","sec":"caja-overflow","c":"How far content can extend past the clip edge before it is clipped by <code>overflow: clip</code>.","v":"non-negative length","i":"<code>0px</code>","h":false,"e":"overflow-clip-margin: 1rem;"},
  {"n":"resize","f":"desbordamiento","nivel":"ampliada","sec":"caja-overflow","c":"If the user can change the size of the box by dragging its corner. <code>overflow</code> other than <code>visible</code>.","v":"<code>none</code>, <code>both</code>, <code>horizontal</code>, <code>vertical</code>, <code>block</code>, <code>inline</code>","i":"<code>none</code>","h":false,"e":"resize: vertical;"},
  {"n":"color","f":"color","nivel":"basica","sec":"caja-colores","c":"Text color and value <code>currentColor</code>.","v":"A color in any notation","i":"Depends on the browser (usually black)","h":true,"e":"color: var(--marca);"},
  {"n":"background-color","f":"color","nivel":"basica","sec":"caja-colores","c":"Background color of the box. It is also seen if the background image does not load.","v":"A color or <code>transparent</code>","i":"<code>transparent</code>","h":false,"e":"background-color: rgb(30 58 138 / .15);"},
  {"n":"opacity","f":"color","nivel":"basica","sec":"caja-colores","c":"Opacity of the whole element, including its text and its descendants.","v":"Number 0 to 1 or percentage of 0 to 100 %","i":"<code>1</code>","h":false,"e":"opacity: .5;"},
  {"n":"background-image","f":"fondos","nivel":"basica","sec":"imagenes-fondo","c":"One or more image or gradient layers. The first is painted in front.","v":"<code>none</code>, <code>url()</code>, a gradient or <code>image-set()</code>","i":"<code>none</code>","h":false,"e":"background-image: url(\"patio.jpg\");"},
  {"n":"background-position","f":"fondos","nivel":"basica","sec":"imagenes-fondo","c":"Positions the background image within its positioning area.","v":"Horizontal axis: <code>left</code>, <code>center</code> or <code>right</code>. Vertical axis: <code>top</code>, <code>center</code> or <code>bottom</code>. Also supports length or percentage","i":"<code>0% 0%</code>","h":false,"e":"background-position: center top;"},
  {"n":"background-size","f":"fondos","nivel":"basica","sec":"imagenes-fondo","c":"Scales the background image. <code>cover</code> fills the area and may crop the image. <code>contain</code> keeps the whole image visible.","v":"<code>auto</code>, <code>cover</code>, <code>contain</code> or dimensions","i":"<code>auto</code>","h":false,"e":"background-size: cover;"},
  {"n":"background-repeat","f":"fondos","nivel":"basica","sec":"imagenes-fondo","c":"If the image is repeated and on which axes.","v":"<code>repeat</code>, <code>no-repeat</code>, <code>repeat-x</code>, <code>repeat-y</code>, <code>space</code>, <code>round</code>","i":"<code>repeat</code>","h":false,"e":"background-repeat: no-repeat;"},
  {"n":"background","f":"fondos","nivel":"basica","sec":"imagenes-fondo","c":"Gather the background properties in a single statement.","v":"Color, image, position/size, repetition, scrolling and boxes","i":"Each component","h":false,"e":"background: navy url(\"patio.jpg\") center / cover no-repeat;","ab":"shorthand-fondos"},
  {"n":["background-position-x","background-position-y"],"f":"fondos","nivel":"ampliada","sec":"imagenes-fondo","c":"Adjust only the horizontal or vertical axis of the position.","v":"<code>left</code>, <code>center</code>, <code>right</code> in X; <code>top</code>, <code>center</code>, <code>bottom</code> in Y; also length and percentage","i":"<code>0%</code>","h":false,"e":"background-position-y: 25%;"},
  {"n":"background-attachment","f":"fondos","nivel":"ampliada","sec":"imagenes-fondo","c":"Link the image to the box, to the scrollable content or to the window.","v":"<code>scroll</code>, <code>local</code>, <code>fixed</code>","i":"<code>scroll</code>","h":false,"e":"background-attachment: local;"},
  {"n":"background-origin","f":"fondos","nivel":"ampliada","sec":"imagenes-fondo","c":"From which box the size and position of the background are calculated.","v":"<code>border-box</code>, <code>padding-box</code>, <code>content-box</code>","i":"<code>padding-box</code>","h":false,"e":"background-origin: content-box;"},
  {"n":"background-clip","f":"fondos","nivel":"ampliada","sec":"imagenes-fondo","c":"Sets how far the background is painted. <code>padding-box</code> prevents it from showing beneath a dashed or dotted border.","v":"<code>border-box</code>, <code>padding-box</code>, <code>content-box</code>, <code>text</code>","i":"<code>border-box</code>","h":false,"e":"background-clip: padding-box;"},
  {"n":"background-blend-mode","f":"fondos","nivel":"ampliada","sec":"imagenes-fondo","c":"Mix the background layers with each other and the base color.","v":"<code>normal</code>, <code>multiply</code>, <code>screen</code>, <code>overlay</code>…","i":"<code>normal</code>","h":false,"e":"background-blend-mode: multiply;"},
  {"n":"border","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"The line that delimits the box on all four sides. Its thickness takes up space.","v":"Thickness, style and color","i":"Each component","h":false,"e":"border: 2px solid navy;","ab":"shorthand-bordes"},
  {"n":"border-width","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"Border thickness on one to four sides.","v":"length or <code>thin</code>, <code>medium</code>, <code>thick</code>","i":"<code>medium</code>","h":false,"e":"border-width: 2px;"},
  {"n":"border-style","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"Style of the border line. <code>none</code> removes the border.","v":"<code>none</code>, <code>solid</code>, <code>dashed</code>, <code>dotted</code>... (value table)","i":"<code>none</code>","h":false,"e":"border-style: dashed;"},
  {"n":"border-color","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"The color, without altering the thickness or stroke.","v":"A color","i":"<code>currentColor</code>","h":false,"e":"border-color: navy;"},
  {"n":"border-radius","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"Rounding of corners. In a square box, a radius of 50% produces a circle.","v":"From one to four radii: length or percentage","i":"<code>0</code>","h":false,"e":"border-radius: 12px;","ab":"shorthand-bordes"},
  {"n":"box-shadow","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"One or more shadows, without changing the dimensions of the box.","v":"<code>none</code> or a list of shadows; <code>inset</code> optional","i":"<code>none</code>","h":false,"e":"box-shadow: 0 4px 12px #0003;"},
  {"n":"outline","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"An outline that does not displace neighboring boxes. Use it to point the focus.","v":"Thickness, style and color","i":"Each component","h":false,"e":"outline: 3px solid navy;","ab":"shorthand-bordes"},
  {"n":"outline-offset","f":"bordes","nivel":"basica","sec":"caja-bordes","c":"The separation between the contour and the edge.","v":"length; negative to bring it closer to the inside","i":"<code>0</code>","h":false,"e":"outline-offset: 3px;"},
  {"n":["border-top","border-right","border-bottom","border-left"],"f":"bordes","nivel":"ampliada","sec":"caja-bordes","c":"The full edge of a physical side.","v":"Thickness, style and color","i":"Each component","h":false,"e":"border-bottom: 2px solid teal;"},
  {"n":["border-top-width","border-top-style","border-top-color","border-right-width","border-right-style","border-right-color","border-bottom-width","border-bottom-style","border-bottom-color","border-left-width","border-left-style","border-left-color"],"f":"bordes","nivel":"ampliada","sec":"caja-bordes","c":"A single component (grosor, style, or color) on a single physical side.","v":"Those of <code>border-width</code>, <code>border-style</code> and <code>border-color</code>","i":"Each component","h":false,"e":"border-top-color: navy;"},
  {"n":["border-inline","border-block","border-inline-start","border-inline-end","border-block-start","border-block-end"],"f":"bordes","nivel":"ampliada","sec":"caja-bordes","c":"Borders of the logical ends: the axis of the line or the axis of the blocks, complete or of a single end.","v":"Thickness, style and color","i":"Each component","h":false,"e":"border-inline-start: 4px solid teal;"},
  {"n":["border-top-left-radius","border-top-right-radius","border-bottom-right-radius","border-bottom-left-radius"],"f":"bordes","nivel":"ampliada","sec":"caja-bordes","c":"Two values create an elliptical corner.","v":"One or two radii: length or percentage","i":"<code>0</code>","h":false,"e":"border-top-left-radius: 12px;"},
  {"n":["border-start-start-radius","border-start-end-radius","border-end-start-radius","border-end-end-radius"],"f":"bordes","nivel":"ampliada","sec":"caja-bordes","c":"The radius of a corner according to the writing direction.","v":"One or two radii: length or percentage","i":"<code>0</code>","h":false,"e":"border-start-end-radius: 12px;"},
  {"n":["outline-width","outline-style","outline-color"],"f":"bordes","nivel":"ampliada","sec":"caja-bordes","c":"The contour components separately.","v":"Like the ones on the edge; <code>outline-style</code> also admits <code>auto</code>","i":"<code>medium</code>, <code>none</code> and <code>auto</code>","h":false,"e":"outline-color: navy;"},
  {"n":"font-family","f":"tipografia","nivel":"basica","sec":"ampliacion-typography","c":"Ordered list of fonts. End with a generic font family.","v":"Font names and generic families, separated by commas","i":"Depends on the browser","h":true,"e":"font-family: system-ui, sans-serif;"},
  {"n":"font-size","f":"tipografia","nivel":"basica","sec":"ampliacion-typography","c":"Font size.","v":"length, percentage, <code>small</code>…<code>xx-large</code>, <code>smaller</code>, <code>larger</code>","i":"<code>medium</code>","h":true,"e":"font-size: 1rem;"},
  {"n":"font-weight","f":"tipografia","nivel":"basica","sec":"ampliacion-typography","c":"Weight or thickness of strokes.","v":"<code>normal</code>, <code>bold</code>, <code>bolder</code>, <code>lighter</code> or a number of 1 to 1000","i":"<code>normal</code>","h":true,"e":"font-weight: 600;"},
  {"n":"font-style","f":"tipografia","nivel":"basica","sec":"ampliacion-typography","c":"Inclination: normal, italic or oblique.","v":"<code>normal</code>, <code>italic</code>, <code>oblique</code> with optional angle","i":"<code>normal</code>","h":true,"e":"font-style: italic;"},
  {"n":"line-height","f":"tipografia","nivel":"basica","sec":"ampliacion-typography","c":"Height of each line. A unitless number is inherited as a factor.","v":"<code>normal</code>, number without unit, length or percentage","i":"<code>normal</code>","h":true,"e":"line-height: 1.6;"},
  {"n":"font","f":"tipografia","nivel":"basica","sec":"ampliacion-typography","c":"Shorthand for font style, variant, weight, width, size, line height and family. Size and family are required.","v":"Optional font settings, size, optional / line height, and family","i":"Each component","h":true,"e":"font: italic 600 1.125rem/1.6 system-ui, sans-serif;","ab":"shorthand-tipografia"},
  {"n":["font-stretch","font-width"],"f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"Width of characters, if the font offers variants. <code>font-width</code> is the new name of <code>font-stretch</code>.","v":"<code>normal</code>, <code>condensed</code>, <code>expanded</code>... or percentage","i":"<code>normal</code>","h":true,"e":"font-stretch: condensed;"},
  {"n":"font-variant","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"It gathers typographical variants: capital letters, figures, ligatures...","v":"Key words for each variant","i":"<code>normal</code>","h":true,"e":"font-variant: small-caps;","ab":"shorthand-tipografia"},
  {"n":"font-variant-caps","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"Capitalization variants such as small caps.","v":"<code>normal</code>, <code>small-caps</code>, <code>all-small-caps</code>, <code>petite-caps</code>…","i":"<code>normal</code>","h":true,"e":"font-variant-caps: small-caps;"},
  {"n":"font-variant-numeric","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"Figure shape: tabulars to align columns, fractions, zero with bar...","v":"<code>normal</code>, <code>tabular-nums</code>, <code>oldstyle-nums</code>, <code>diagonal-fractions</code>, <code>slashed-zero</code>…","i":"<code>normal</code>","h":true,"e":"font-variant-numeric: tabular-nums;"},
  {"n":"font-variant-ligatures","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"If ligatures are used, such as the union of \"fi\".","v":"<code>normal</code>, <code>none</code>, <code>common-ligatures</code>, <code>no-common-ligatures</code>…","i":"<code>normal</code>","h":true,"e":"font-variant-ligatures: none;"},
  {"n":"font-kerning","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"If you apply the space setting between pairs of letters that the font brings.","v":"<code>auto</code>, <code>normal</code>, <code>none</code>","i":"<code>auto</code>","h":true,"e":"font-kerning: normal;"},
  {"n":"font-optical-sizing","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"If a variable font adapts its design to the size of the letter.","v":"<code>auto</code>, <code>none</code>","i":"<code>auto</code>","h":true,"e":"font-optical-sizing: auto;"},
  {"n":"font-size-adjust","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"Adjusts the font size to maintain the x-height when a fallback font is used.","v":"<code>none</code> or a number","i":"<code>none</code>","h":true,"e":"font-size-adjust: .5;"},
  {"n":"font-synthesis","f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"Controls whether the browser can synthesize bold, italic or small caps when the font does not provide them.","v":"<code>none</code> or a combination of <code>weight</code>, <code>style</code>, <code>small-caps</code>","i":"<code>weight style small-caps</code>","h":true,"e":"font-synthesis: none;"},
  {"n":["font-feature-settings","font-variation-settings"],"f":"tipografia","nivel":"ampliada","sec":"ampliacion-typography","c":"Directly controls OpenType features and variable font axes. Use these when a dedicated property is unavailable.","v":"<code>normal</code> or four-letter labels with their value","i":"<code>normal</code>","h":true,"e":"font-variation-settings: \"wght\" 650;"},
  {"n":"text-align","f":"texto","nivel":"basica","sec":"ampliacion-typography","c":"Horizontal alignment of lines within the block.","v":"<code>start</code>, <code>end</code>, <code>left</code>, <code>right</code>, <code>center</code>, <code>justify</code>","i":"<code>start</code>","h":true,"e":"text-align: start;"},
  {"n":"text-indent","f":"texto","nivel":"basica","sec":"ampliacion-typography","c":"Indentation of the first line.","v":"length or percentage","i":"<code>0</code>","h":true,"e":"text-indent: 1.5em;"},
  {"n":"letter-spacing","f":"texto","nivel":"basica","sec":"ampliacion-typography","c":"Additional separation between characters.","v":"<code>normal</code> or length","i":"<code>normal</code>","h":true,"e":"letter-spacing: .02em;"},
  {"n":"text-transform","f":"texto","nivel":"basica","sec":"ampliacion-typography","c":"Visual change of uppercases and lowercases, without modifying the HTML text.","v":"<code>none</code>, <code>capitalize</code>, <code>uppercase</code>, <code>lowercase</code>","i":"<code>none</code>","h":true,"e":"text-transform: uppercase;"},
  {"n":"text-decoration","f":"texto","nivel":"basica","sec":"ampliacion-typography","c":"Gather the line, style, color and thickness of the decoration.","v":"Line, style, color and thickness","i":"Each component","h":false,"e":"text-decoration: underline 2px;","ab":"shorthand-tipografia"},
  {"n":"text-underline-offset","f":"texto","nivel":"basica","sec":"ampliacion-typography","c":"Distance between the underline and the text.","v":"<code>auto</code>, length or percentage","i":"<code>auto</code>","h":true,"e":"text-underline-offset: .2em;"},
  {"n":"word-spacing","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Additional separation between words.","v":"<code>normal</code> or length","i":"<code>normal</code>","h":true,"e":"word-spacing: .1em;"},
  {"n":"text-align-last","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Alignment of the last line of a justified paragraph.","v":"<code>auto</code> and the values of <code>text-align</code>","i":"<code>auto</code>","h":true,"e":"text-align-last: start;"},
  {"n":"text-decoration-line","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"What decorative lines are drawn; they can be combined.","v":"<code>none</code>, <code>underline</code>, <code>overline</code>, <code>line-through</code>","i":"<code>none</code>","h":false,"e":"text-decoration-line: underline;"},
  {"n":"text-decoration-style","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Trace of the decorative line.","v":"<code>solid</code>, <code>double</code>, <code>dotted</code>, <code>dashed</code>, <code>wavy</code>","i":"<code>solid</code>","h":false,"e":"text-decoration-style: wavy;"},
  {"n":"text-decoration-color","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Color of the decorative line.","v":"A color","i":"<code>currentColor</code>","h":false,"e":"text-decoration-color: currentColor;"},
  {"n":"text-decoration-thickness","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Thickness of the decorative line.","v":"<code>auto</code>, <code>from-font</code>, length or percentage","i":"<code>auto</code>","h":false,"e":"text-decoration-thickness: .1em;"},
  {"n":"text-underline-position","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Position of the underline. <code>under</code> draws it below descenders.","v":"<code>auto</code>, <code>under</code>, <code>from-font</code>","i":"<code>auto</code>","h":true,"e":"text-underline-position: under;"},
  {"n":"text-decoration-skip-ink","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"If the underline is interrupted where it crosses letters like g or p.","v":"<code>auto</code>, <code>none</code>, <code>all</code>","i":"<code>auto</code>","h":true,"e":"text-decoration-skip-ink: auto;"},
  {"n":"text-shadow","f":"texto","nivel":"ampliada","sec":"ampliacion-typography","c":"Shadow of the letters.","v":"<code>none</code> or a list of displacements, blur and colour","i":"<code>none</code>","h":true,"e":"text-shadow: 0 1px 2px rgb(0 0 0 / .2);"},
  {"n":"list-style","f":"texto","nivel":"ampliada","sec":"pseudoelementos","c":"Gather the type, position, and image of the marker in a list.","v":"Type, position and image","i":"Each component","h":true,"e":"list-style: square outside;"},
  {"n":["list-style-type","list-style-position","list-style-image"],"f":"texto","nivel":"ampliada","sec":"pseudoelementos","c":"Marker shape, whether it is inside or outside the element box and whether it is an image.","v":"<code>disc</code>, <code>decimal</code>, <code>none</code>, a string…; <code>inside</code>, <code>outside</code>; <code>url()</code>","i":"<code>disc</code>, <code>outside</code>, <code>none</code>","h":true,"e":"list-style-type: \"– \";"},
  {"n":"display","f":"flujo","nivel":"basica","sec":"caja-display","c":"What type of box the element generates and how it behaves in the flow.","v":"<code>block</code>, <code>inline</code>, <code>inline-block</code>, <code>none</code>, <code>flow-root</code>... (value table)","i":"<code>inline</code>","h":false,"e":"display: inline-block;"},
  {"n":"visibility","f":"flujo","nivel":"basica","sec":"ocultar-elementos","c":"Hides the element while preserving its space. A descendant can use <code>visible</code> to appear.","v":"<code>visible</code>, <code>hidden</code>, <code>collapse</code>","i":"<code>visible</code>","h":true,"e":"visibility: hidden;"},
  {"n":"float","f":"flujo","nivel":"basica","sec":"caja-float","c":"Moves a box to one side of its container and lets text wrap around it.","v":"<code>none</code>, <code>left</code>, <code>right</code>","i":"<code>none</code>","h":false,"e":"float: left;"},
  {"n":"clear","f":"flujo","nivel":"basica","sec":"caja-float","c":"Makes the block start below the previous floats.","v":"<code>none</code>, <code>left</code>, <code>right</code>, <code>both</code>, <code>inline-start</code>, <code>inline-end</code>","i":"<code>none</code>","h":false,"e":"clear: both;"},
  {"n":"vertical-align","f":"flujo","nivel":"ampliada","sec":"caja-display","c":"Vertical position of an inline box, such as an image or an icon, with respect to the accompanying text.","v":"<code>baseline</code>, <code>middle</code>, <code>top</code>, <code>bottom</code>, <code>text-top</code>, length...","i":"<code>baseline</code>","h":false,"e":"vertical-align: middle;"},
  {"n":"content","f":"flujo","nivel":"ampliada","sec":"pseudoelementos","c":"Content generated by <code>::before</code> and <code>::after</code>. These pseudo-elements are not generated without it.","v":"<code>normal</code>, <code>none</code>, a chain, <code>url()</code>, <code>attr()</code>, counters","i":"<code>normal</code>","h":false,"e":"content: \"→ \";"},
  {"n":"position","f":"posicion","nivel":"basica","sec":"caja-position","c":"Positions the box in normal flow, with offsets, out of flow, fixed to the viewport, or sticky.","v":"<code>static</code>, <code>relative</code>, <code>absolute</code>, <code>fixed</code>, <code>sticky</code>","i":"<code>static</code>","h":false,"e":"position: relative;"},
  {"n":["top","right","bottom","left"],"f":"posicion","nivel":"basica","sec":"posicion-desplazamientos","c":"Distance from each side of the reference. They only act in positioned boxes.","v":"<code>auto</code>, length or percentage","i":"<code>auto</code>","h":false,"e":"top: 0;"},
  {"n":"z-index","f":"posicion","nivel":"basica","sec":"posicion-z-index","c":"Which box is drawn in front when they overlap, within the same stacking context.","v":"<code>auto</code> or an integer","i":"<code>auto</code>","h":false,"e":"z-index: 2;"},
  {"n":"inset","f":"posicion","nivel":"basica","sec":"posicion-desplazamientos","c":"Shorthand for <code>top</code>, <code>right</code>, <code>bottom</code> and <code>left</code>.","v":"From one to four values, as <code>margin</code>","i":"<code>auto</code>","h":false,"e":"inset: 0;","ab":"posicion-desplazamientos"},
  {"n":["inset-inline","inset-block","inset-inline-start","inset-inline-end","inset-block-start","inset-block-end"],"f":"posicion","nivel":"ampliada","sec":"posicion-indicar","c":"Offsets at one or both ends of a logical axis, according to the writing direction.","v":"<code>auto</code>, length or percentage","i":"<code>auto</code>","h":false,"e":"inset-inline-end: 1rem;"},
  {"n":"isolation","f":"posicion","nivel":"basica","sec":"posicion-z-index","c":"With isolate, the box creates its own stacking context and its inner layers are arranged inside it.","v":"<code>auto</code> or <code>isolate</code>","i":"<code>auto</code>","h":false,"e":"isolation: isolate;"},
  {"n":"scroll-margin-top","f":"posicion","nivel":"basica","sec":"posicion-tabla-anclas","c":"Adds a higher separation when moving the view to an element, for example by following a link to an anchor.","v":"length","i":"<code>0</code>","h":false,"e":"scroll-margin-top: 5rem;"},
  {"n":"perspective","f":"posicion","nivel":"ampliada","sec":"position-parallax","c":"Sets the observation distance of the 3D transformations of their descendants.","v":"<code>none</code> or non-negative length","i":"<code>none</code>","h":false,"e":"perspective: 10px;"},
  {"n":"transform-style","f":"posicion","nivel":"ampliada","sec":"position-parallax","c":"Determines whether children retain their position in 3D space or flatten in the plane of the element.","v":"<code>flat</code> or <code>preserve-3d</code>","i":"<code>flat</code>","h":false,"e":"transform-style: preserve-3d;"},
  {"n":"transform","f":"posicion","nivel":"ampliada","sec":"position-parallax","c":"Apply visual transformations. In 3D parallax, translateZ changes depth and scale compensates for apparent size change.","v":"<code>none</code> or functions such as <code>translateZ()</code> and <code>scale()</code>","i":"<code>none</code>","h":false,"e":"transform: translateZ(-10px) scale(2);"}
];
const valores = {
  "box-sizing": {
    "titulo": "Box-sizing values",
    "columnas": [
      "Value",
      "Effect: what the 280 px measure",
      "Content width",
      "Width to the outer edge"
    ],
    "filas": [
      [
        "<code>content-box</code>",
        "Just the content.",
        "280 px",
        "280 + 40 + 4 = 324 px"
      ],
      [
        "<code>border-box</code>",
        "The contents, the filling and the edge.",
        "280 − 40 − 4 = 236 px",
        "280 px"
      ]
    ]
  },
  "overflow": {
    "titulo": "Overflow values",
    "columnas": [
      "Value",
      "Effect",
      "Example"
    ],
    "filas": [
      [
        "<code>visible</code>",
        "The contents can come out of the box. It is the initial value; it can overlap with other elements.",
        "<code>overflow: visible;</code>"
      ],
      [
        "<code>hidden</code>",
        "Cut the surplus without offering scroll bars. Programmatic scrolling may exist.",
        "<code>overflow: hidden;</code>"
      ],
      [
        "<code>clip</code>",
        "Trim and do not create a removable container, not even by JavaScript.",
        "<code>overflow: clip;</code>"
      ],
      [
        "<code>scroll</code>",
        "Creates a scrollable area and requests bars even without overflow; their appearance depends on the system.",
        "<code>overflow-y: scroll;</code>"
      ],
      [
        "<code>auto</code>",
        "Allows scrolling when content needs it.",
        "<code>overflow: auto;</code>"
      ]
    ]
  },
  "border-style": {
    "titulo": "Border-style values",
    "columnas": [
      "Value",
      "Effect",
      "Example"
    ],
    "filas": [
      [
        "<code>none</code>",
        "No edge.",
        "<code>border-style: none;</code>"
      ],
      [
        "<code>hidden</code>",
        "Hidden; in boards with collapsed edges takes priority.",
        "<code>border-style: hidden;</code>"
      ],
      [
        "<code>dotted</code>",
        "Dots.",
        "<code>border-style: dotted;</code>"
      ],
      [
        "<code>dashed</code>",
        "Dashes.",
        "<code>border-style: dashed;</code>"
      ],
      [
        "<code>solid</code>",
        "Continuous line.",
        "<code>border-style: solid;</code>"
      ],
      [
        "<code>double</code>",
        "Two lines.",
        "<code>border-style: double;</code>"
      ],
      [
        "<code>groove</code>",
        "Groove.",
        "<code>border-style: groove;</code>"
      ],
      [
        "<code>ridge</code>",
        "Ridge.",
        "<code>border-style: ridge;</code>"
      ],
      [
        "<code>inset</code>",
        "Sunken appearance.",
        "<code>border-style: inset;</code>"
      ],
      [
        "<code>outset</code>",
        "High appearance.",
        "<code>border-style: outset;</code>"
      ]
    ]
  },
  "box-shadow": {
    "titulo": "Values of a shadow",
    "columnas": [
      "Value",
      "Effect",
      "Example"
    ],
    "filas": [
      [
        "<code>offset-x</code>",
        "Horizontal displacement; negative to the left. Mandatory.",
        "<code>0</code>"
      ],
      [
        "<code>offset-y</code>",
        "Vertical displacement; negative upwards. Mandatory.",
        "<code>4px</code>"
      ],
      [
        "<code>blur</code>",
        "Non-negative blur; 0 leaves a sharp edge.",
        "<code>12px</code>"
      ],
      [
        "<code>spread</code>",
        "Expand the shadow; a negative value contracts it.",
        "<code>2px</code>"
      ],
      [
        "<code>color</code>",
        "Shadow color; alpha-supported.",
        "<code>rgb(0 0 0 / .2)</code>"
      ],
      [
        "<code>inset</code>",
        "Draw the shadow inside the box.",
        "<code>inset</code>"
      ]
    ]
  },
  "display": {
    "titulo": "Display values",
    "columnas": [
      "Value",
      "Effect",
      "Dimensions and separation"
    ],
    "filas": null
  },
  "position": {
    "titulo": "Comparison of the five position values",
    "columnas": [
      "Value",
      "Keep your space?",
      "Reference",
      "Do you admit displacements?"
    ],
    "filas": [
      [
        "<code>static</code>",
        "Yes.",
        "His place in the normal flow.",
        "No."
      ],
      [
        "<code>relative</code>",
        "Yes, in its original position.",
        "The position he would occupy in the flow.",
        "Yes."
      ],
      [
        "<code>absolute</code>",
        "No.",
        "Its container block, often the nearest ancestor.",
        "Yes."
      ],
      [
        "<code>fixed</code>",
        "No.",
        "Usually, the browser window (viewport).",
        "Yes."
      ],
      [
        "<code>sticky</code>",
        "Yes.",
        "The nearest travel area, within the limits of your container.",
        "Yes."
      ]
    ]
  }
};

window.U02_PROPIEDADES = { familias, propiedades, valores };

// ─────────────────────────────── Generación ───────────────────────────────
const nombres = p => Array.isArray(p.n) ? p.n : [p.n];
const titulo = p => nombres(p).map(n => C(n)).join(', ');
const familia = id => familias.find(f => f.id === id);
const filtrar = ({ familia: f, apartado, nivel, props }) => {
  if (props) {
    const lista = props.split(',').map(x => x.trim());
    return lista.map(n => propiedades.find(p => nombres(p).includes(n))).filter((p, i, a) => p && a.indexOf(p) === i);
  }
  return propiedades.filter(p => (!f || p.f === f) && (!apartado || apartado.split(' ').includes(p.sec)) && (!nivel || p.nivel === nivel))
    .sort((a, b) => (a.nivel === b.nivel ? 0 : a.nivel === 'basica' ? -1 : 1));
};
function tablaPropiedades(lista, caption) {
  const columnas = ['Property', 'What it controls', 'Common values', 'Initial value', 'Inherited?', 'Example'];
  const filas = lista.map(p => {
    const nivel = p.nivel === 'ampliada' ? ' <span class="prop-nivel">extended</span>' : '';
    const abreviatura = p.ab ? ' <a class="prop-shorthand" href="#' + p.ab + '">shorthand</a>' : '';
    return `<tr data-glossary="${nombres(p).join(' ')}"><th scope="row">${titulo(p)}${nivel}${abreviatura}</th><td>${p.c}</td><td>${p.v}</td><td>${p.i}</td><td>${p.h ? 'Yes' : 'No'}</td><td>${C(p.e)}</td></tr>`;
  });
  return `<table class="prop-table"><caption>${caption}</caption><thead><tr>${columnas.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.join('')}</tbody></table>`;
}
function tablaValores(id) {
  const t = valores[id];
  if (!t || !t.filas) return '';
  const filas = t.filas.map(([v, ...rest]) => `<tr><th scope="row">${v}</th>${rest.map(x => `<td>${x}</td>`).join('')}</tr>`).join('\n');
  return `<table class="prop-values"><caption data-glossary="${id}">${t.titulo}</caption><thead><tr>${t.columnas.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>\n${filas}\n</tbody></table>`;
}
const disclosure = (caption, html) => `<details class="table-disclosure"><summary>${caption}</summary><div class="table-wrap">${html}</div></details>`;

// Las filas de display se conservan tal y como estaban escritas en el HTML.
const displayOriginal = document.querySelector('[data-tabla-valores="display"] template');
if (displayOriginal) valores.display.filas = [...displayOriginal.content.querySelectorAll('tbody tr')].map(tr => [...tr.children].map(td => td.innerHTML));

// Tablas de los apartados.
for (const el of document.querySelectorAll('[data-tabla-propiedades]')) {
  const lista = filtrar(el.dataset);
  const fam = familia(el.dataset.familia);
  const caption = el.dataset.titulo || `${fam ? fam.titulo : 'Section'} properties`;
  el.outerHTML = disclosure(caption, tablaPropiedades(lista, caption));
}
for (const el of document.querySelectorAll('[data-tabla-valores]')) {
  const id = el.dataset.tablaValores;
  el.outerHTML = disclosure(valores[id].titulo, tablaValores(id));
}

})();
