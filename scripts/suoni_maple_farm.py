#!/usr/bin/env python3
"""Sintetizza i 19 effetti sonori di /maple-farm/.

Il progetto originale usa effetti di Epidemic Sound, la cui licenza per un
videogioco sul web non risulta verificata: qui ogni suono nasce da calcoli
(onde, rumore filtrato), senza campioni di terzi. Il seme e' fisso, quindi il
risultato si puo' rigenerare.

Uso: python3 scripts/suoni_maple_farm.py [cartella]   (default: maple-farm/sounds)
Servono NumPy e ffmpeg.
"""
import pathlib
import subprocess
import sys

import numpy as np

SR = 44100
DST = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "maple-farm/sounds")


def tempo(d):
    return np.arange(int(SR * d)) / SR


def rumore(d, seme):
    return np.random.default_rng(seme).standard_normal(int(SR * d))


def banda(x, basso, alto):
    """Filtro passa-banda in frequenza, con fianchi morbidi."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    peso = 1 / (1 + (basso / np.maximum(f, 1)) ** 6) / (1 + (f / alto) ** 6)
    return np.fft.irfft(np.fft.rfft(x) * peso, len(x))


def colpo(d, attacco, decadimento):
    t = tempo(d)
    return np.minimum(t / attacco, 1) * np.exp(-t / decadimento)


def tono(freq, d=None):
    """Sinusoide con frequenza costante o variabile nel tempo."""
    f = np.full(int(SR * d), float(freq)) if d else freq
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def curva(d, punti):
    """Interpola [(istante, valore), ...] su tutta la durata."""
    x, y = zip(*punti)
    return np.interp(tempo(d), x, y)


def verso(freq, inviluppo, formanti, armoniche=24):
    """Voce di animale: armoniche pesate da risonanze che si spostano."""
    fase = 2 * np.pi * np.cumsum(freq) / SR
    out = np.zeros(len(freq))
    for n in range(1, armoniche + 1):
        f = freq * n
        peso = sum(g / (1 + ((f - c) / l) ** 2) for c, l, g in formanti)
        out += np.sin(n * fase) * peso * (f < SR / 2.5) / n ** 0.4
    return out * inviluppo


def metti(totale, suono, t0, volume=1.0):
    i = int(t0 * SR)
    n = min(len(suono), len(totale) - i)
    if n > 0:
        totale[i:i + n] += suono[:n] * volume


def campana(f, d, dec):
    t = tempo(d)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (dec / r ** 0.7))
               for r, a in ((1, 1), (2, .45), (3.01, .2), (4.2, .1))) * np.minimum(t / .003, 1)


def fruscio(d, seme, basso, alto, punti):
    return banda(rumore(d, seme), basso, alto) * curva(d, punti)


def basket():
    x = np.zeros(int(SR * .37))
    metti(x, tono(curva(.3, [(0, 210), (.08, 130), (.3, 120)])) * colpo(.3, .002, .05), 0)
    metti(x, banda(rumore(.25, 1), 900, 4200) * colpo(.25, .002, .035), .01, .5)
    metti(x, banda(rumore(.2, 2), 1500, 5000) * colpo(.2, .002, .02), .12, .3)
    return x


def coin():
    x = np.zeros(int(SR * .8))
    metti(x, campana(1319, .3, .10), 0, .8)
    metti(x, campana(1760, .7, .20), .08)
    return x


def reward():
    x = np.zeros(int(SR * 1.9))
    for i, f in enumerate((587.3, 740, 880, 1174.7)):
        metti(x, campana(f, 1.2, .38), i * .13, .8)
    metti(x, campana(1480, 1.1, .4), .62, .5)
    return x


def letter():
    x = np.zeros(int(SR * .9))
    metti(x, fruscio(.35, 3, 1800, 8000, [(0, 0), (.06, .5), (.18, .15), (.25, .4), (.35, 0)]), 0, .5)
    metti(x, campana(988, .5, .12), .34, .55)
    metti(x, campana(1319, .5, .14), .44, .55)
    return x


def page():
    return fruscio(.52, 4, 1500, 9000, [(0, 0), (.05, .35), (.16, .9), (.24, .25), (.32, .6), (.52, 0)])


def crop():
    x = np.zeros(int(SR * .7))
    for i in range(5):
        metti(x, banda(rumore(.12, 10 + i), 1200, 7000) * colpo(.12, .003, .022), .02 + i * .055, .5 + .1 * i)
    metti(x, tono(curva(.2, [(0, 320), (.2, 520)])) * colpo(.2, .004, .06), .36, .5)
    return x


def pick():
    x = np.zeros(int(SR * .75))
    metti(x, banda(rumore(.3, 20), 1500, 7500) * colpo(.3, .02, .07), 0, .45)
    metti(x, tono(curva(.12, [(0, 520), (.12, 980)])) * colpo(.12, .002, .035), .2, .9)
    metti(x, tono(curva(.2, [(0, 200), (.2, 140)])) * colpo(.2, .002, .05), .4, .7)
    return x


def pull():
    x = np.zeros(int(SR * .42))
    metti(x, fruscio(.2, 21, 300, 2200, [(0, .1), (.16, .8), (.2, 0)]), 0, .6)
    metti(x, tono(curva(.16, [(0, 240), (.16, 720)])) * colpo(.16, .003, .05), .18)
    return x


def dig():
    x = np.zeros(int(SR * .55))
    metti(x, banda(rumore(.25, 22), 400, 3500) * colpo(.25, .004, .05), 0, .9)
    metti(x, tono(curva(.2, [(0, 150), (.2, 70)])) * colpo(.2, .003, .06), .01, .9)
    metti(x, banda(rumore(.3, 23), 900, 5000) * colpo(.3, .03, .07), .2, .35)
    return x


def seed():
    x, caso = np.zeros(int(SR * .8)), np.random.default_rng(24)
    for t0 in np.sort(caso.uniform(.02, .6, 13)):
        f = caso.uniform(1800, 3400)
        metti(x, tono(f, .05) * colpo(.05, .001, .008), t0, caso.uniform(.4, 1))
    metti(x, banda(rumore(.7, 25), 2500, 8000) * colpo(.7, .1, .2), 0, .12)
    return x


def gocce(d, seme, quante, basso, alto):
    x, caso = np.zeros(int(SR * d)), np.random.default_rng(seme)
    for t0 in caso.uniform(0, d - .12, quante):
        f = caso.uniform(basso, alto)
        metti(x, tono(curva(.09, [(0, f), (.09, f * 1.7)])) * colpo(.09, .003, .02), t0, caso.uniform(.2, 1))
    return x


def water():
    d = 1.75
    x = fruscio(d, 26, 1200, 7000, [(0, 0), (.15, .5), (1.2, .45), (d, 0)]) * .45
    return x + gocce(d, 27, 42, 700, 1900) * .45


def well():
    d = 2.0
    x = fruscio(d, 28, 250, 2200, [(0, 0), (.2, .8), (1.3, .6), (d, 0)]) * .5
    x += gocce(d, 29, 34, 260, 800) * .7
    return x


def milk():
    x = np.zeros(int(SR * 1.6))
    for i, t0 in enumerate((.02, .42, .82, 1.2)):
        metti(x, fruscio(.32, 30 + i, 1800, 6500, [(0, 0), (.03, 1), (.2, .4), (.32, 0)]), t0, .7)
        metti(x, tono(curva(.3, [(0, 620 + 40 * i), (.3, 760 + 40 * i)])) * colpo(.3, .02, .09), t0, .18)
    return x


def cow():
    d = 1.45
    f = curva(d, [(0, 118), (.25, 150), (.9, 142), (d, 98)])
    f = f * (1 + .012 * tono(5.2, d)[:len(f)])
    inv = curva(d, [(0, 0), (.12, .55), (.45, 1), (1.05, .85), (d, 0)])
    apri = curva(d, [(0, 260), (.45, 560), (1.1, 480), (d, 280)])
    return verso(f, inv, [(apri, 130, 1), (apri * 1.9, 220, .35), (2300, 500, .05)], 30)


def cat():
    d = 1.0
    f = curva(d, [(0, 480), (.25, 720), (.55, 660), (d, 430)])
    inv = curva(d, [(0, 0), (.1, .5), (.35, 1), (.7, .6), (d, 0)])
    apri = curva(d, [(0, 700), (.4, 1700), (.7, 1300), (d, 650)])
    return verso(f, inv, [(apri, 420, 1), (3100, 600, .25)], 14)


def coccode(d, f0, f1):
    f = curva(d, [(0, f0), (d * .35, f1), (d, f0 * .8)])
    return verso(f, curva(d, [(0, 0), (d * .12, 1), (d * .5, .5), (d, 0)]), [(1100, 380, 1), (2500, 600, .4)], 12)


def hen():
    x = np.zeros(int(SR * .95))
    for t0, d, v in ((0, .1, .6), (.17, .1, .7), (.34, .1, .7), (.52, .36, 1)):
        metti(x, coccode(d, 430, 560 if d < .2 else 800), t0, v)
    return x


def rooster():
    x = np.zeros(int(SR * 1.85))
    for t0, d, a, b, c in ((0, .17, 520, 700, 620), (.22, .15, 640, 800, 720),
                           (.42, .24, 760, 980, 880), (.70, 1.1, 820, 1020, 560)):
        f = curva(d, [(0, a), (d * .3, b), (d, c)])
        inv = curva(d, [(0, 0), (.03, 1), (d * .7, .75), (d, 0)])
        metti(x, verso(f, inv, [(1500, 500, 1), (2900, 700, .45)], 10), t0)
    return x


def rain():
    """Venti secondi che si richiudono: la coda sfuma dentro l'inizio."""
    d, giunta = 20, 2
    x = banda(rumore(d + giunta, 40), 700, 9000) * .5 + banda(rumore(d + giunta, 41), 150, 900) * .5
    x += gocce(d + giunta, 42, 900, 1500, 4200) * .25
    n, g = int(d * SR), int(giunta * SR)
    s = np.sqrt(np.linspace(0, 1, g))
    x[:g] = x[:g] * s + x[n:n + g] * s[::-1]
    return x[:n]


def birds():
    """Quaranta secondi di campagna: aria leggera e richiami radi."""
    d, giunta, caso = 40, 2, np.random.default_rng(43)
    x = banda(rumore(d + giunta, 44), 200, 1400) * .035
    t0 = .8
    while t0 < d - 3:
        f, passi = caso.uniform(2300, 4300), int(caso.integers(2, 7))
        volume, tipo = caso.uniform(.25, 1), int(caso.integers(0, 3))
        for i in range(passi):
            n = caso.uniform(.06, .15)
            giro = [(0, f), (n * .4, f * 1.22), (n, f * .92)] if tipo == 0 else \
                [(0, f * 1.2), (n, f * .85)] if tipo == 1 else [(0, f * .9), (n, f * 1.15)]
            metti(x, tono(curva(n, giro)) * np.sin(np.pi * tempo(n) / n) ** 1.5, t0, volume * .5)
            t0 += n + caso.uniform(.03, .1)
        t0 += caso.uniform(.7, 2.8)
    n, g = int(d * SR), int(giunta * SR)
    s = np.sqrt(np.linspace(0, 1, g))
    x[:g] = x[:g] * s + x[n:n + g] * s[::-1]
    return x[:n]


# Volume medio (dB) di ogni effetto: quello che il mixer del gioco si aspetta.
LIVELLI = {
    basket: -20, birds: -30, cat: -23, coin: -24, cow: -22, crop: -23, dig: -22, hen: -23, letter: -24,
    milk: -24, page: -25, pick: -23, pull: -23, rain: -28, reward: -24, rooster: -26, seed: -26, water: -24, well: -23,
}


def main():
    DST.mkdir(parents=True, exist_ok=True)
    for suono, db in LIVELLI.items():
        x = suono()
        x = x - x.mean()
        x *= 10 ** (db / 20) / np.sqrt(np.mean(x ** 2))
        picco = np.abs(x).max()
        if picco > .7:  # niente distorsione: comanda il picco
            x *= .7 / picco
        if suono not in (rain, birds):
            coda = int(.01 * SR)
            x[-coda:] *= np.linspace(1, 0, coda)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
             "-map_metadata", "-1", "-fflags", "+bitexact", "-b:a", "96k", str(DST / f"{suono.__name__}.mp3")],
            input=x.astype("<f4").tobytes(), check=True)
    print(f"{len(LIVELLI)} effetti in {DST}")


if __name__ == "__main__":
    main()
