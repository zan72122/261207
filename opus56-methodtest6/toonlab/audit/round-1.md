# 監査 1 回目

- 対象：第 1 世代（commit 45886bf）
- 採点者：この作業の経緯を知らない別エージェント（毎回新しく起動）。どちらが自作かは伝えていない
- 採点者に伏せていた対応：木 X=基準 Y=自作 / 布 X=自作 Y=基準 / 金属 X=自作 Y=基準
- 自作側の結果：S0=0、S1=2（木 1、布 1）

以下は採点者の報告の原文。

```
LOOK-DEV AUDIT: all 18 images viewed at full size, close/macro also as 2-7x crops. Coordinates are approximate px in the 1280x860 images.
No S0 found: no missing maps, tile seams or obvious repeats.
S1 total: 3 (wood-Y 1, fabric-X 1, metal-Y 1).

SCORES (whole / close / macro)
- wood X 72 / 66 / 55
- wood Y 68 / 55 / 45
- fabric X 62 / 50 / 42
- fabric Y 74 / 62 / 64
- metal X 70 / 66 / 64
- metal Y 73 / 57 / 45

WOOD X
- S2 macro, whole slab top: grain is soft and smeared, with no pores or crisp fibre, like an enlarged low-res photo. Real wood shows sharp latewood lines, pores and fine fibre here.
- S2 close, ball (403,375): stray dark tick on the plank seam, with a faint vertical trace above it. It reads as a leftover fragment; a real joint runs the full plank width or is absent.
- S2 macro/close: long plank joints are faint and partly merge with the grain, while butt ends are clear (macro 525,780). Real joints are consistent.
- S3 whole, sheet upper left (686-760, 72-108): one short plank has much harder, barcode-like stripes than its neighbours.

WOOD Y
- S1 macro (280-1280, 490-700) and (0-950, 130-240); also close, ball upper left (40-370, 130-240) and slab (700-1040, 640-700): the cathedral arches are wide, airbrushed gradients with almost no fibre inside. They read as painted or CG at a glance. Real arches are narrow, crisp latewood lines with irregular edges and fibre running through them.
- S2 macro (820-1280, 390-470): very wide, flat dark band with a hard edge, cut square at the butt joint. Real latewood is thinner and varies in tone.
- S2 close, drum lower left (955-1010, 370-500): saturated red-brown rectangle that looks like a pasted patch. Real board variation is subtler and shows grain.
- S2 macro, plank edges (y≈240 and 485; butt joint 268,620): continuous pale grey-violet highlight lines and a doubled bevel at the ends. This looks like a uniform emboss; real gaps are dark, with broken highlights.
- S2 close, ball centre and drum: straight-grain planks have near-parallel, grooved ridges, like turned or extruded material. Real rings wander and are nearly flat after sanding.
- S3 macro: pore flecks are sparse, blurry smudges.

Wood verdict: X, between slight and clear. X's grain is irregular and natural in tone. Y has better plank layout and figure variety and is nearly equal in the whole view, but its arches fall apart up close.

FABRIC X
- S1 macro, front edge and face (all x, 560-860); also close, ball: a square grid of pin-holes with smooth raised bumps. It reads as plain-woven canvas or embossed vinyl/book cloth, not knit. Knitted cotton shows columns of interlocking V loops with fuzzy yarn.
- S2 close and macro: yarn surface is smooth and slightly plastic, with little fuzz or fibre.
- S2 whole, drum and slab front: visible crosshatch/graph-paper lines from thick-thin yarns; acceptable for linen, wrong for jersey.
- S3 close, ball bottom (430,520): faint curved moire.

FABRIC Y
- S2 close, drum and slab: reads as continuous fine pinstripes or corduroy, because individual stitches are not resolved. Real jersey shows small V loops breaking each column.
- S2 close, ball centre to right (350-760, 150-400): wavy, concentric moire bands. Real cloth would show even columns.
- S2 macro (560-740, 680-810 enlarged): columns are straight ladder-like lines with dots, not true V stitches, and very regular.
- S3 macro: a few thin pale horizontal fibres (720,340; 600,500) look like scratches.

Fabric verdict: Y, clear. It has the directional columns, soft mottling and matte look of T-shirt jersey. X is a decent woven cloth but the wrong construction.

METAL X
- S2 macro (650-940, 220-385), close (930-1070, 720-775): water-spot clusters are clean, flat, overlapping ellipses with visible stacked outlines, like decals. Real dried drops have irregular, broken rims. This is the nearest to S1.
- S2 close, ball lower half and drum: almost featureless, so they drift towards satin plastic. Used metal shows haze, smudges and fine wear.
- S2 macro (0-1280, 450-560): scratches are long, curved, similar in width and hair-like; some look beaded/dashed when enlarged. Real scratches vary in depth and length.

METAL Y
- S1 macro (0-1280, 0-540), close, slab top: strong grainy relief plus soft dimples reads as plaster, snow or concrete, not metal. Used sheet metal stays microscopically flat, with wear mostly changing reflection sharpness and only occasional shallow dents.
- S2 close, ball reflections (dark bar 560,260; right strip): edges have an orange-peel ripple, slightly too strong.
- S3 macro (570,620; 690,595; 875,640): bright glints around pits are a little blobby.

Metal verdict: split; X slight overall. Y is clearly better on ball, drum and sheet, with believable haze, micro-scratches and pits. X stays recognisably metal in every view, while Y's slab fails in close and macro. Reducing Y's fine relief would probably put Y ahead.
```
