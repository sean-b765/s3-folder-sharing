import { buildStructure, getLodashPath } from "../util/helpers.mjs"
import { join, trim, wrapSingle } from "../util/string-utils.mjs"
import assert from "assert"

// Folder contents builder
const input = [
  {
    Key: 'org_12345/shareddd/',
    Size: 0
  },
  {
    Key: 'org_12345/shareddd/1.png',
    Size: 1663264
  },
  {
    Key: "org_12345/shareddd/1.png/",
    Size: 0,
  },
  {
    Key: 'org_12345/shareddd/hello/',
    Size: 0
  },
  {
    Key: 'org_12345/shareddd/hello/test.png',
    Size: 0
  }
]

const map = buildStructure(input, 'org_12345/shareddd/')
const expectedResult = {
  '1.png': {
    _metadata: { Size: 1663264, Key: '1.png', LastModified: undefined }
  },
  '1.png/': {
    _metadata: { Size: 0, Key: '1.png/', LastModified: undefined }
  },
  'hello/': {
    _metadata: { Size: 0, Key: 'hello/', LastModified: undefined },
    'test.png': {
      _metadata: { Size: 0, Key: 'hello/test.png', LastModified: undefined }
    }
  }
}
assert.equal(JSON.stringify(map), JSON.stringify(expectedResult))

// Lodash path generator
assert.equal(getLodashPath('sharedd/hello'), 'sharedd/.hello')
assert.equal(getLodashPath('sharedd/hello.png'), 'sharedd/["hello.png"]')
assert.equal(getLodashPath('sharedd/hello.png/'), 'sharedd/["hello.png/"]')

// String-Utils
assert.equal(join('/', 'org_12345/sharedd///', '//filename.png'), 'org_12345/sharedd/filename.png')

assert.equal(trim('  ///asd/qwe/// ', '/'), 'asd/qwe')

assert.equal(wrapSingle('///qqq', '/'), '/qqq/')

assert.equal(join('/', 'org_12345/sharedd//', '', '', '/test.png'), 'org_12345/sharedd/test.png')