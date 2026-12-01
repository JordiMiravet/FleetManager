
const path = require('path');

module.exports = function (config) {
    config.set({
        coverageReporter: {
            dir: path.join(__dirname, './coverage/frontend'),
            subdir: '.',
            reporters: [
                { type: 'html' },
                { type: 'lcovonly', file: 'lcov.info' },
                { type: 'text-summary' },
            ],
        },
    });
};
