#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const smokeConfig = require('./smoke-test.config');

console.log('\n🔥 Starting Smoke Test Suite\n');
console.log('Configuration:');
console.log('  - Browsers: Chrome, Safari');
console.log('  - Viewports: Desktop (1920x1080), Mobile (375x667)');
console.log('  - Execution: Sequential (no parallel)');
console.log('  - Test Variants: 4 combinations');
console.log('  - Reporting: Allure\n');

// Clean previous allure results
const allureResultsDir = path.join(__dirname, 'allure-results');
if (fs.existsSync(allureResultsDir)) {
  console.log('🧹 Cleaning previous Allure results...');
  fs.rmSync(allureResultsDir, { recursive: true, force: true });
}

// Ensure allure-results directory exists
if (!fs.existsSync(allureResultsDir)) {
  fs.mkdirSync(allureResultsDir, { recursive: true });
}

let currentTest = 0;
const totalTests = smokeConfig.combinations.length;
const results = [];

function runTest(combination) {
  return new Promise((resolve, reject) => {
    currentTest++;
    const startTime = Date.now();
    console.log(`\n[${currentTest}/${totalTests}] Running: ${combination.displayName}`);
    console.log('─'.repeat(60));
    console.log(`⏱️  Started at: ${new Date().toLocaleTimeString()}`);

    // Progress monitor - shows message every 15 seconds
    const progressInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      console.log(`⏳ Still running ${combination.displayName}... (${elapsed}s elapsed)`);
    }, 15000);

    const viewport = smokeConfig.viewports.find(v => v.name === combination.viewport);
    const env = {
      ...process.env,
      BROWSER: combination.browser,
      VIEWPORT_WIDTH: viewport.width.toString(),
      VIEWPORT_HEIGHT: viewport.height.toString(),
      HEADLESS: 'true'
    };

    const cucumberProcess = spawn('npx', [
      'cucumber-js',
      '--parallel', '1',
      '--tags', '@smoke'
    ], {
      env,
      stdio: 'inherit',
      shell: true
    });

    cucumberProcess.on('close', (code) => {
      clearInterval(progressInterval);
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);

      results.push({
        combination: combination.displayName,
        status: code === 0 ? 'PASSED' : 'FAILED',
        exitCode: code,
        duration: duration
      });

      if (code === 0) {
        console.log(`✅ ${combination.displayName} - PASSED (${duration}s)`);
      } else {
        console.log(`❌ ${combination.displayName} - FAILED (${duration}s)`);
      }

      resolve();
    });

    cucumberProcess.on('error', (err) => {
      clearInterval(progressInterval);
      console.error(`Error running ${combination.displayName}:`, err);
      results.push({
        combination: combination.displayName,
        status: 'ERROR',
        error: err.message
      });
      resolve();
    });
  });
}

async function runAllTests() {
  for (const combination of smokeConfig.combinations) {
    await runTest(combination);
  }

  // Print summary
  console.log('\n' + '═'.repeat(60));
  console.log('🔥 SMOKE TEST SUMMARY');
  console.log('═'.repeat(60));

  results.forEach(result => {
    const icon = result.status === 'PASSED' ? '✅' : '❌';
    const duration = result.duration ? ` (${result.duration}s)` : '';
    console.log(`${icon} ${result.combination}: ${result.status}${duration}`);
  });

  const passed = results.filter(r => r.status === 'PASSED').length;
  const failed = results.filter(r => r.status === 'FAILED').length;
  const totalDuration = results.reduce((sum, r) => sum + parseFloat(r.duration || 0), 0).toFixed(1);

  console.log('\n' + '─'.repeat(60));
  console.log(`Total: ${totalTests} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`Total Execution Time: ${totalDuration}s (~${(totalDuration / 60).toFixed(1)} minutes)`);
  console.log('─'.repeat(60) + '\n');

  // Generate Allure report
  console.log('📊 Generating Allure report...');
  const allureProcess = spawn('npx', ['allure', 'generate', 'allure-results', '--clean', '-o', 'allure-report'], {
    stdio: 'inherit',
    shell: true
  });

  allureProcess.on('close', (code) => {
    if (code === 0) {
      console.log('\n✅ Smoke test execution complete!');
      console.log('📄 Allure report generated: allure-report/index.html');
      console.log('\n💡 To view the report, run: npm run allure:open\n');
    } else {
      console.error('\n❌ Failed to generate Allure report');
      process.exit(1);
    }
  });

  allureProcess.on('error', (err) => {
    console.error('Error generating Allure report:', err);
    process.exit(1);
  });
}

runAllTests().catch(err => {
  console.error('Error running smoke tests:', err);
  process.exit(1);
});
