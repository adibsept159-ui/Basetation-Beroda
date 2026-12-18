function generateRandomPositions() {
    const x = Math.floor(Math.random() * 301); // Random x between 0 and 300
    const y = Math.floor(Math.random() * 301); // Random y between 0 and 300
    const r = Math.floor(Math.random() * 361); // Random rotation between 0 and 360 degrees
    return { x: x, y: y, r: r };
}

module.exports = generateRandomPositions;
