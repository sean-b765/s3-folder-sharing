import lodash from 'lodash'
const { set } = lodash

export function buildResponse(statusCode, body) {
  return {
    statusCode,
    isBase64Encoded: false,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  }
}

/**
 * Check aws ResponseMetadata
 * @see https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-smithy-types/Interface/ResponseMetadata/
 * @param {*} response 
 * @returns 
 */
export function isSuccess(response) {
  if (!response || typeof response != 'object') return false
  if (!response.$metadata || typeof response.$metadata != 'object') return false
  
  const $metadata = response.$metadata
  if (!$metadata.httpStatusCode || typeof $metadata.httpStatusCode != 'number') return false

  const successCodes = [200, 201, 202, 204, 207]
  const { httpStatusCode } = $metadata

  return successCodes.includes(httpStatusCode)
}

/**
 * @param {String} path 
 * @returns lodash accessor for a s3 key
 */
export function getLodashPath(path) {
  let str = ''

  // Split the path manually to preserve trailing slashes
  const parts = path.match(/([^/]+\/?|\/)/g).filter(Boolean)

  parts.forEach((el, i) => {
    el = el.replace(/"/g, '\\"')
    if (el.includes('.')) {
      if (el.endsWith('/')) {
        // Directory with a period in its name
        str += `["${el}"]`
      } else {
        // File with a period in its name
        str += `["${el}"]`
      }
    } else {
      if (i === 0) {
        // First element
        str += el
      } else {
        // Intermediate element
        str += '.' + el
      }
    }
  })

  return str
}


export function buildStructure(files, key) {
  const root = {}

  files.forEach(file => {
    file.Key = file.Key.substring(key.length)
    if (!file.Key.length) return

    const path = getLodashPath(file.Key)

    set(root, path, { _metadata: { Size: file.Size, Key: file.Key, LastModified: file.LastModified } })
  })

  return root
}