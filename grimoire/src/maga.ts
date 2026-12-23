import { star } from "./night.ts"

/** The flying magician, facing right in a 290 by 210 box. Hair, cape and gown each have their own wind. */
const gradient = (id: string, x1: number, y1: number, x2: number, y2: number, ...colors: string[]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`

export const MAGA_DEFS = gradient("mC",155,60,0,110,"#33217a","#6844c4","#a583f0")
  + gradient("mD",155,80,20,140,"#1d1150","#3a2590")
  + gradient("mG",175,90,50,190,"#ffffff","#efe6ff","#a98ce6")
  + gradient("mT",150,125,30,165,"#cbb8f3","#8f70d6")
  + gradient("mH",168,30,46,72,"#1c0d2b","#4b2468","#9a5cb8")
  + gradient("mP",180,25,118,0,"#2c1b6b","#6c47c9")
  + `<radialGradient id="mO"><stop stop-color="#fffbe6"/><stop offset=".18" stop-color="#ffe9ad" stop-opacity=".9"/><stop offset=".45" stop-color="#ffcf7a" stop-opacity=".3"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>`

const gold = (d: string, width = 1.3) => `<path fill="none" stroke="#f0d08c" stroke-width="${width}" stroke-linecap="round" d="${d}"/>`

export const MAGA_CSS = `.orb{transform-box:fill-box;transform-origin:center;animation:orb 2.600s ease-in-out infinite}@keyframes orb{50%{transform:scale(.8)}}`
  + `.bob{animation:bob 2.300s ease-in-out infinite alternate}@keyframes bob{from{transform:translateY(-5px) rotate(-1deg)}to{transform:translateY(5px) rotate(1.200deg)}}`
  + `.hair{transform-origin:162px 40px;animation:wind 1.100s ease-in-out infinite alternate}.cape{transform-origin:156px 62px;animation:wind 1.900s ease-in-out infinite alternate}`
  + `.gown{transform-origin:150px 130px;animation:wind 2.300s ease-in-out -.7s infinite alternate}@keyframes wind{from{transform:rotate(-3deg) skewX(3deg)}to{transform:rotate(4deg) skewX(-4deg) scaleX(1.060)}}`

export const MAGA = `<g class="cape"><path fill="url(#mD)" d="M156 66C138 98 118 114 90 123C64 131 44 126 18 142C46 142 70 150 94 142C122 132 146 114 156 90Z"/>
<path fill="url(#mC)" d="M162 57C138 58 122 78 96 85C66 93 40 76 0 92C18 100 22 110 12 126C40 112 62 122 86 119C114 116 136 106 154 82Z"/>${gold("M12 126C40 112 62 122 86 119C114 116 136 106 154 82")}
<path fill="none" stroke="#c9b0ff" stroke-width=".8" opacity=".5" d="M150 66C132 84 112 97 86 100C62 102 44 94 22 100"/></g>
<g class="gown"><path fill="url(#mT)" d="M150 108C146 136 118 150 90 153C68 155 50 150 26 162C46 164 52 170 46 178C80 174 120 180 150 170Z"/></g>
<path fill="none" stroke="#f0d08c" stroke-width="2.600" stroke-linecap="round" d="M28 203L250 184"/>
<circle cx="264" cy="181" r="32" fill="url(#mO)" opacity=".7"/><path fill="#ffe3a1" d="M268 165A16.500 16.500 0 1 0 280 189A15 15 0 0 1 268 165Z"/>
<path fill="#2c1b6b" d="M160 184C166 182 172 184 180 189L186 190L164 192ZM138 187C146 185 152 188 158 191L163 192.300L141 194Z"/>
<path fill="url(#mG)" d="M151 90C146 101 145 112 147 124C149 146 138 162 114 172C92 181 66 178 40 190C66 189 72 193 70 199C96 199 112 192 134 190C150 189 164 189 175 186C179 164 176 136 169 114C166 104 164 98 164 90Z"/>
<path fill="none" stroke="#a98ce6" stroke-width=".9" stroke-linecap="round" opacity=".8" d="M154 112C158 146 146 168 116 182M160 112C166 144 162 170 148 184M165 116C171 142 171 166 166 182"/>${gold("M70 199C96 199 112 192 134 190C150 189 164 189 175 186")}
<path fill="url(#mG)" d="M151 92C147 81 149 69 155 61C161 57 169 58 172 63C174 72 167 82 164 92Z"/>${gold("M150.500 91C155 94 160 94 164.500 91",2.4)}${gold("M157 94C156 104 154 112 149 122",1)}
<g class="hair"><path fill="url(#mH)" d="M170 25C152 24 149 38 138 46C124 56 104 47 84 55C70 60 58 55 40 61C56 64 63 72 54 82C76 72 92 79 110 75C104 82 96 84 88 85C118 88 146 76 162 54Z"/>
<path fill="none" stroke="#d59af0" stroke-width=".9" stroke-linecap="round" opacity=".65" d="M156 38C146 54 126 62 106 61C88 61 76 66 62 67M158 44C148 60 130 70 112 70"/></g>
<path fill="#f7d8c8" d="M163 30C171 26 177 30 177.300 36L180 41L177.300 42.500C177.800 47 174.500 50 170.500 49L168.500 52L169.500 61Q164 66 158 59C162 52 160 40 163 30Z"/>
<path fill="none" stroke="#2a1540" stroke-width="1" stroke-linecap="round" d="M172 38.500Q174.500 40.300 176.600 38.700"/><path fill="none" stroke="#c9506f" stroke-width="1.200" stroke-linecap="round" d="M174.600 45.600L176.800 45.200"/>
<path fill="url(#mH)" d="M164 26C172 25 177 28 177 33C171 32 168 36 167 42C166 50 166 58 160 68C156 58 156 36 164 26Z"/>
<path fill="url(#mP)" d="M147 33C147 19 136 8 112 0C142-6 170 5 180 22Z"/>${gold("M147.500 32C158 31 170 26 179.500 21",2.6)}
<path fill="url(#mP)" d="M130 38C142 28 174 15 196 17C203 18 204 21 198 24C180 33 152 41 136 41.500C130 41.700 127 40.500 130 38Z"/><path fill="none" stroke="#b796ff" stroke-width=".9" stroke-linecap="round" opacity=".8" d="M133 37C146 29 174 18 195 18.500M120 1C144-1 162 6 172 18"/><path fill="#ffe3a1" d="${star(112,4,5.500)}"/>
<circle cx="226" cy="38" r="30" fill="url(#mO)" class="orb"/>
<path fill="#f7d8c8" d="M196 55C202 53 207 49 212 45C215 43 217 45 215 47L218 46C219 48 214 52 210 54C206 57 202 59 198 60Z"/>
<path fill="url(#mG)" d="M163 60C176 65 190 61 200 52C205 55 206 60 204 66C201 80 196 90 186 98C188 84 180 78 166 76C160 73 159 64 163 60Z"/>${gold("M200 52C205 55 206 60 204 66C201 80 196 90 186 98")}
<path fill="url(#mC)" d="M154 62C160 55 171 56 173 63C168 69 160 71 153 70Z"/><circle cx="170" cy="63" r="2.200" fill="#ffe3a1"/>
<path fill="#fffdf0" class="orb" d="${star(226,38,11)}"/>`
