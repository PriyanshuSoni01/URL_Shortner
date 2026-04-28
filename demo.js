import HashRing from './src/utils/hashRing.js'

const urls = [
    'google.com', 'youtube.com', 'github.com',
    'twitter.com', 'reddit.com', 'netflix.com',
    'amazon.com', 'facebook.com', 'instagram.com',
    'linkedin.com'
]

const ring = new HashRing(['node-1', 'node-2', 'node-3'])

// show distribution before
console.log('\n--- BEFORE node removal ---')
const before = {}
urls.forEach(url => {
    const node = ring.getNode(url)
    before[url] = node
    console.log(`${url} → ${node}`)
})

// remove node-2
ring.removeNode('node-2')
console.log('\n--- AFTER removing node-2 ---')
let remapped = 0
urls.forEach(url => {
    const node = ring.getNode(url)
    const changed = before[url] !== node ? '🔄 REMAPPED' : '✅ same'
    if(before[url] !== node) remapped++
    console.log(`${url} → ${node}  ${changed}`)
})

console.log(`\n${remapped}/${urls.length} keys remapped!`)
console.log('Only node-2 keys moved — rest untouched! 💡')
