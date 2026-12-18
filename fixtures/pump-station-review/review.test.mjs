import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const read = path => readFileSync(new URL(path, import.meta.url))
const json = path => JSON.parse(read(path))
const sizes = { pump: [1.715, 1.17, .7], tank: [2.76, 4.5, 2.4], valve: [.84, 1.031, .64] }

function check(branches) {
  const id = 'station-' + branches
  const meta = json('scenes/' + id + '/meta.json')
  const doc = json('scenes/' + id + '/scene.' + meta.revision + '.json')
  assert.equal(meta.id, id)
  assert.equal(meta.name, doc.project)
  assert.equal(meta.revision, doc.revision)
  assert.equal(meta.twinCount, doc.twins.length)
  assert.equal(doc.version, '1.1')
  assert.equal(doc.unit, 'm')
  const byId = new Map(doc.twins.map(t => [t.id, t]))
  assert.equal(byId.size, doc.twins.length)
  const select = type => doc.twins.filter(t => t.type === type)
  for (const type of ['pump', 'valve', 'tank', 'flowpipe', 'flowline', 'flowsurface']) {
    const count = { tank: 2, pump: branches, valve: branches, flowpipe: 3 * branches + 2, flowline: 1, flowsurface: 1 }
    assert.equal(select(type).length, count[type], type)
  }
  const keys = new Set()
  for (const t of doc.twins) {
    assert.ok(!t.pending, t.id)
    if (t.component !== 'model') {
      assert.equal((t.pipe ?? t.line ?? t.surface).speed, 0)
      continue
    }
    const key = t.bindings.find(b => b.when.field === 'deviceId').when.value
    assert.ok(key && !keys.has(key) && t.label.text.includes(key), t.id)
    keys.add(key)
    const asset = doc.assets.find(a => a.id === t.assetId)
    const prefix = 'models/' + t.assetId + '/'
    const info = json(prefix + 'meta.json')
    assert.equal(info.id, t.assetId)
    assert.equal(info.revision, asset.revision)
    assert.deepEqual(info.anchors, asset.anchors)
    assert.equal(info.check.sha256, createHash('sha256').update(read(prefix + 'model.glb')).digest('hex'))
    assert.deepEqual(info.check.size.map(n => +n.toFixed(3)), sizes[t.type])
    assert.deepEqual(t.transform.s, [1, 1, 1])
    assert.ok(asset.anchors.some(a => a.id === t.label.anchorId))
    if (t.type !== 'valve') assert.ok(Math.abs(t.transform.p[1] + info.check.min[1]) < 1e-6)
  }
  const spec = json('dataspecs/' + doc.specs[0].id + '/spec.json')
  assert.deepEqual(spec.fields.map(f => f.key), doc.specs[0].fields)
  // 总管的三通用固定世界坐标，支管的折点在各自的局部坐标系下。
  const world = (t, index) => t.pipe.points.at(index).map((v,k) => v + t.transform.p[k])
  let intake = world(byId.get('feed'), -1)
  let outlet = world(byId.get('return'), 0)
  assert.deepEqual(byId.get('feed').start, { twinId: 'T01', anchorId: 'outlet' })
  assert.deepEqual(byId.get('return').end, { twinId: 'T02', anchorId: 'inlet' })
  assert.equal(byId.get('T02').transform.p[0] - byId.get('T01').transform.p[0], 10)
  assert.deepEqual(doc.camera, doc.views.find(v => v.name === '评审全景').camera)
  for (let i = 1; i <= branches; i++) {
    const pump = byId.get('P0' + i)
    const valve = byId.get('V0' + i)
    assert.equal(pump.transform.p[2], -1.5 + (i - 1) * 3)
    assert.equal(pump.transform.p[2], valve.transform.p[2])
    const branch = select('flowpipe').filter(p => p.group === pump.group)
    assert.equal(branch.length, 3)
    const inlet = branch.find(p => p.end?.twinId === pump.id)
    const exit = branch.find(p => p.start?.twinId === valve.id)
    assert.equal(inlet.end.anchorId, 'inlet')
    assert.deepEqual(world(inlet, 0), intake)
    assert.deepEqual(world(exit, -1), outlet)
    if (i === 2) {
      intake = world(inlet, 1)
      outlet = world(exit, 1)
    }
    const discharge = branch.find(p => p.start?.twinId === pump.id)
    assert.equal(discharge.start.anchorId, 'outlet')
    assert.deepEqual(discharge.end, { twinId: valve.id, anchorId: 'inlet' })
    assert.equal(exit.start.anchorId, 'outlet')
  }
  return doc
}

test('双泵、双罐和阀组引用完整，尺寸与制作报告一致', () => check(2))
test('第三支路复用原资产，保留两条已有支路和设备键', () => {
  const base = check(2)
  const expanded = check(3)
  assert.deepEqual(base.assets, expanded.assets)
  for (const twin of base.twins.filter(t => t.group)) {
    assert.deepEqual(twin, expanded.twins.find(t => t.id === twin.id))
  }
})
