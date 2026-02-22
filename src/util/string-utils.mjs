/**
 * 
 * @param {String} str 
 * @param {String} chars any chars to remove from the left of the string
 * @returns {String}
 */
export function ltrim(str, chars) {
    if (typeof str != 'string' || typeof chars != 'string') return str
    return str.trimStart().replace(new RegExp(`^${chars}+`), '')
}

/**
 * 
 * @param {String} str 
 * @param {String} chars any chars to remove from the right of the string
 * @returns {String}
 */
export function rtrim(str, chars) {
    if (typeof str != 'string' || typeof chars != 'string') return str
    return str.trimEnd().replace(new RegExp(`${chars}+$`), '')
}

/**
 * Applies `ltrim` and `rtrim`
 * @param {String} str 
 * @param {String} chars any chars to remove from start and end of string
 * @returns {String}
 */
export function trim(str, chars) {
    if (typeof str != 'string' || typeof chars != 'string') return str
    return rtrim(ltrim(str, chars), chars)
}

/**
 * Wrap `char` arround `str`, ensuring only one occurrence exists at start and end
 * @param {String} str 
 * @param {String} char char to wrap around string
 * @returns 
 */
export function wrapSingle(str, char) {
    if (typeof str != 'string' || typeof char != 'string') return str
    return wrap(trim(str, char), char)
}

/**
 * 
 * @param {String} str 
 * @param {String} char single char to wrap around str, if does not exist already
 * @returns {String}
 */
export function wrap(str, char) {
    if (typeof str != 'string' || typeof char != 'string') return str
    return append(prepend(str, char), char)
}

/**
 * 
 * @param {String} str 
 * @param {String} char single char to append to str, if not already appended
 * @returns {String}
 */
export function append(str, char) {
    if (typeof str != 'string' || typeof char != 'string') return str
    if (str.at(-1) != char) str += char
    return str
}

/**
 * 
 * @param {String} str 
 * @param {String} char single char to prepend to str, if not already prepended
 * @returns {String}
 */
export function prepend(str, char) {
    if (typeof str != 'string' || typeof char != 'string') return str
    if (str.at(0) != char) str = char + str
    return str
}

/**
 * Joins `strs` into a single string delimited by `char`. Will trim any existing `char` if it wraps each `strs`
 * @param {String} char 
 * @param  {...String} strs 
 * @returns {String}
 */
export function join(char, ...strs) {
    return strs.map(str => trim(str, char)).filter(el => !!el).join(char)
}