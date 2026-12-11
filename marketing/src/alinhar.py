#!/usr/bin/env python3
"""Calcula o tempo de cada palavra de uma narração a partir do áudio e do texto exato (sem serviço externo).

Uso:  python3 marketing/src/alinhar.py audio/explica.mp3 audio/explica.txt audio/explica.json

Como funciona: o ffmpeg encontra as pausas do áudio; cada trecho de fala é casado, por programação dinâmica,
com uma sequência de palavras que termina em pontuação (ou numa tag [pause]); dentro do trecho, o tempo é
dividido pelas palavras conforme o número de letras. Erro médio medido: 0,15 s, suficiente para legendas.
Tags de voz entre colchetes ([warmly], [pause] etc.) são removidas do texto."""
import json, re, subprocess, sys


def falas(audio, ruido='-38dB', minimo=0.18):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', f'silencedetect=noise={ruido}:d={minimo}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio],
                               capture_output=True, text=True).stdout)
    ini = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    fim = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    trechos, t = [], 0.0
    for a, b in zip(ini, fim + [dur] * (len(ini) - len(fim))):
        if a - t > 0.05: trechos.append((t, a))
        t = b
    if dur - t > 0.05: trechos.append((t, dur))
    return trechos


def peso_falado(p):
    """Tamanho aproximado da palavra falada: números e "R$" duram mais do que a escrita sugere."""
    if p.startswith('R$'): return 7  # "reais"
    dig = re.sub(r'\D', '', p)
    if dig: return 5 * len(dig.lstrip('0') or '0') + 3
    return len(re.sub(r'\W', '', p)) + 1


def palavras(texto):
    pal, quebra = [], set()
    for tok in texto.split():
        if re.fullmatch(r'\[[^\]]+\]', tok):
            if pal: quebra.add(len(pal))  # tag de pausa/emoção: fronteira possível
            continue
        pal.append(tok)
        if re.search(r'[.,;:?!…]$', tok): quebra.add(len(pal))
    quebra.add(len(pal))
    return pal, sorted(quebra)


def alinhar(trechos, pal, quebras):
    peso = [peso_falado(p) for p in pal]
    acum = [0]
    for w in peso: acum.append(acum[-1] + w)
    taxa = sum(b - a for a, b in trechos) / acum[-1]
    pos = list(range(len(pal) + 1))  # pode quebrar entre quaisquer palavras, com multa se não houver pontuação
    multa = [0 if j in quebras or j == 0 else 1.0 for j in pos]
    S, B, INF = len(trechos), len(pos), float('inf')
    custo = [[INF] * B for _ in range(S + 1)]
    volta = [[None] * B for _ in range(S + 1)]
    custo[0][0] = 0
    for k in range(1, S + 1):
        dur = trechos[k - 1][1] - trechos[k - 1][0]
        for j in range(1, B):
            for i in range(j):
                if custo[k - 1][i] == INF: continue
                c = custo[k - 1][i] + ((acum[pos[j]] - acum[pos[i]]) * taxa - dur) ** 2 + multa[j]
                if c < custo[k][j]: custo[k][j], volta[k][j] = c, i
    if custo[S][B - 1] == INF: raise SystemExit('Não foi possível casar o texto com o áudio: confira se o texto é o mesmo da narração.')
    cortes, j = [], B - 1
    for k in range(S, 0, -1):
        i = volta[k][j]; cortes.append((pos[i], pos[j], trechos[k - 1])); j = i
    res = []
    for a, b, (t0, t1) in reversed(cortes):
        tot = acum[b] - acum[a]
        for n in range(a, b):
            s = t0 + (t1 - t0) * (acum[n] - acum[a]) / tot
            e = t0 + (t1 - t0) * (acum[n + 1] - acum[a]) / tot
            res.append([pal[n], round(s, 3), round(e - 0.03, 3)])
    return res


if __name__ == '__main__':
    audio, txt, saida = sys.argv[1:4]
    pal, quebras = palavras(open(txt, encoding='utf-8').read())
    trechos = falas(audio)
    w = alinhar(trechos, pal, quebras)
    json.dump({'audio': audio.split('/')[-1], 'end': w[-1][2], 'words': w}, open(saida, 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'{len(w)} palavras em {len(trechos)} trechos de fala -> {saida}')
