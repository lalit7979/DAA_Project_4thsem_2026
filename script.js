const gridSizeInput = document.getElementById("gridSize");
const generateBtn = document.getElementById("generateBtn");
const chessboard = document.getElementById("chessboard");
const infoDisplay = document.getElementById("info");

let currentGridSize = 8;
let queensOnBoard = new Map();
let isSolving = false;
let isPaused = false;
let solverSpeed = 500;
let solverSteps = 0;
let solutions = [];
let solvePermitted = false;
let validPlacementCount = 0;
let invalidAttemptCount = 0;

// DOM update batching system
let domUpdateQueue = [];
let rafScheduled = false;

function queueDOMUpdate(cell, addClasses, removeClasses) {
    domUpdateQueue.push({ cell, addClasses, removeClasses });

    if (!rafScheduled) {
        rafScheduled = true;
        requestAnimationFrame(() => {
            // Process all queued updates in a single frame
            domUpdateQueue.forEach(({ cell, addClasses, removeClasses }) => {
                if (addClasses) {
                    cell.classList.add(...addClasses);
                }
                if (removeClasses) {
                    cell.classList.remove(...removeClasses);
                }
            });
            domUpdateQueue = [];
            rafScheduled = false;
        });
    }
}

// Generate chessboard grid
function generateChessboard(n) {
    if (isNaN(n) || n < 1 || n > 14) {
        showInfo("Please enter a board size between 1 and 14", "error");
        return;
    }

    currentGridSize = n;
    chessboard.innerHTML = "";
    chessboard.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    chessboard.style.gridTemplateRows = `repeat(${n}, 1fr)`;

    for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
            const cell = document.createElement("div");
            cell.className = "cell";

            if ((row + col) % 2 === 1) {
                cell.classList.add("dark");
            }

            const cellContent = document.createElement("div");
            cellContent.className = "cell-content";

            const rowLabel = document.createElement("div");
            rowLabel.className = "row-label";
            rowLabel.textContent = `R${row + 1}`;

            const colLabel = document.createElement("div");
            colLabel.className = "col-label";
            colLabel.textContent = `C${col + 1}`;

            cellContent.appendChild(rowLabel);
            cellContent.appendChild(colLabel);

            const queenContainer = document.createElement("div");
            queenContainer.className = "queen-container";
            queenContainer.textContent = "♛";
            queenContainer.dataset.row = row;
            queenContainer.dataset.col = col;

            cell.appendChild(cellContent);
            cell.appendChild(queenContainer);
            cell.dataset.row = row;
            cell.dataset.col = col;

            chessboard.appendChild(cell);
        }
    }

    queensOnBoard.clear();
    solvePermitted = true;
    validPlacementCount = 0;
    invalidAttemptCount = 0;
    document.getElementById("queensCount").textContent = `0/${n}`;
    document.getElementById("stepCount").textContent = "0";
    document.getElementById("solutionsCount").textContent = "0";
    document.getElementById("solverStatus").textContent = "Ready";
    showInfo(
        `✓ ${n}×${n} board created! Click "Start Solver" to begin.`,
        "success",
    );
}

// Place queen on cell with animation
function placeQueen(cell, row, col) {
    const key = `${row}-${col}`;
    queensOnBoard.set(key, true);

    queueDOMUpdate(
        cell,
        ["has-queen", "place-animation", "valid-highlight"],
        ["remove-animation", "invalid-highlight"],
    );

    requestAnimationFrame(() => {
        setTimeout(() => {
            requestAnimationFrame(() => {
                queueDOMUpdate(cell, [], ["place-animation"]);
            });
        }, 500);
    });

    validPlacementCount++;
    updateQueensCount();
    playSound("success");
}

// Remove queen from cell
function removeQueen(cell, row, col) {
    const key = `${row}-${col}`;
    queensOnBoard.delete(key);

    queueDOMUpdate(
        cell,
        ["remove-animation"],
        ["place-animation", "valid-highlight"],
    );

    requestAnimationFrame(() => {
        setTimeout(() => {
            requestAnimationFrame(() => {
                queueDOMUpdate(cell, [], ["has-queen", "remove-animation"]);
            });
        }, 400);
    });

    updateQueensCount();
}

// Update queens count display
function updateQueensCount() {
    document.getElementById("queensCount").textContent =
        `${queensOnBoard.size}/${currentGridSize}`;
}

// Highlight cell (neutral/exploring)
function highlightCell(cell, isValid = true) {
    if (isValid) {
        queueDOMUpdate(cell, ["highlight"], []);
        requestAnimationFrame(() => {
            setTimeout(() => {
                requestAnimationFrame(() => {
                    queueDOMUpdate(cell, [], ["highlight"]);
                });
            }, 500);
        });
    }
}

// Show invalid placement with animation
function showInvalidPlacement(cell) {
    queueDOMUpdate(cell, ["invalid-highlight"], []);
    invalidAttemptCount++;
    playSound("error");

    setTimeout(() => {
        requestAnimationFrame(() => {
            queueDOMUpdate(cell, [], ["invalid-highlight"]);
        });
    }, 600);
}

// Show info message
function showInfo(message, type = "") {
    infoDisplay.textContent = message;
    infoDisplay.className = "info " + type;
}

// Play sound feedback (optional - using Web Audio API)
function playSound(type) {
    try {
        const audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        if (type === "success") {
            oscillator.frequency.value = 800;
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                audioContext.currentTime + 0.1,
            );
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } else if (type === "error") {
            oscillator.frequency.value = 400;
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                audioContext.currentTime + 0.15,
            );
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.15);
        }
    } catch (e) {
        // Audio not supported, silently fail
    }
}

// Solve N-Queens
async function solveNQueens() {
    solutions = [];
    solverSteps = 0;
    isSolving = true;
    isPaused = false;

    document.getElementById("startBtn").disabled = true;
    document.getElementById("resetBtn").disabled = true;
    document.getElementById("generateBtn").disabled = true;
    document.getElementById("gridSize").disabled = true;
    document.getElementById("pauseBtn").disabled = false;

    const n = currentGridSize;
    // Use 1D array for better memory efficiency
    const board = new Uint8Array(n * n);
    // Track occupied columns and diagonals for O(1) lookup
    const usedCols = new Uint8Array(n);
    // Main diagonals: (row - col) ranges from -(n-1) to (n-1)
    const usedDiags = new Uint8Array(2 * n - 1);
    // Anti-diagonals: (row + col) ranges from 0 to 2*(n-1)
    const usedAntiDiags = new Uint8Array(2 * n - 1);

    function isSafe(row, col) {
        // Check column
        if (usedCols[col]) return false;
        // Check main diagonal (top-left to bottom-right)
        if (usedDiags[row - col + n - 1]) return false;
        // Check anti-diagonal (top-right to bottom-left)
        if (usedAntiDiags[row + col]) return false;
        return true;
    }

    function markQueen(row, col, value) {
        const idx = row * n + col;
        board[idx] = value;
        usedCols[col] = value;
        usedDiags[row - col + n - 1] = value;
        usedAntiDiags[row + col] = value;
    }

    async function backtrack(row) {
        while (isPaused) {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        if (!isSolving) return;

        solverSteps++;
        document.getElementById("stepCount").textContent = solverSteps;

        if (row === n) {
            // Convert 1D board to 2D array for storage
            const solution = [];
            for (let r = 0; r < n; r++) {
                const rowArr = [];
                for (let c = 0; c < n; c++) {
                    rowArr.push(Boolean(board[r * n + c]));
                }
                solution.push(rowArr);
            }
            solutions.push(solution);
            document.getElementById("solutionsCount").textContent =
                solutions.length;
            return;
        }

        for (let col = 0; col < n; col++) {
            const index = row * n + col;
            const cell = document.querySelectorAll(".cell")[index];

            if (isSafe(row, col)) {
                markQueen(row, col, 1);
                highlightCell(cell, true);
                await new Promise((resolve) => setTimeout(resolve, solverSpeed));
                await backtrack(row + 1);
                markQueen(row, col, 0);
            } else {
                showInvalidPlacement(cell);
                await new Promise((resolve) =>
                    setTimeout(resolve, solverSpeed * 0.5),
                );
            }
        }
    }

    clearAllQueens();
    validPlacementCount = 0;
    invalidAttemptCount = 0;
    await backtrack(0);

    isSolving = false;
    document.getElementById("pauseBtn").disabled = true;
    document.getElementById("pauseBtn").textContent = "Pause";
    document.getElementById("startBtn").disabled = false;
    document.getElementById("resetBtn").disabled = false;
    document.getElementById("generateBtn").disabled = false;
    document.getElementById("gridSize").disabled = false;

    if (solutions.length > 0) {
        displaySolution(0);
        showInfo(
            `✓ Complete! ${solutions.length} solution(s) found in ${solverSteps} steps. (Valid: ${validPlacementCount} | Invalid: ${invalidAttemptCount})`,
            "success",
        );
        document.getElementById("solverStatus").textContent = "Complete";
        playSound("success");
    } else {
        if (n === 2 || n === 3) {
            showInfo(`✗ No solution exists for N=${n}.`, "error");
        } else {
            showInfo(`✗ No solution found for ${n}×${n} board.`, "error");
        }
        document.getElementById("solverStatus").textContent = "No Solution";
    }
}

// Display solution
function displaySolution(index) {
    clearAllQueens();
    const n = currentGridSize;
    const solution = solutions[index];
    const cells = document.querySelectorAll(".cell");

    solution.forEach((row, rowIndex) => {
        row.forEach((hasQueen, colIndex) => {
            if (hasQueen) {
                const cellIndex = rowIndex * n + colIndex;
                const cell = cells[cellIndex];
                placeQueen(cell, rowIndex, colIndex);
            }
        });
    });
}

// Clear all queens
function clearAllQueens() {
    const cells = document.querySelectorAll(".cell.has-queen");
    cells.forEach((cell) => {
        const row = parseInt(
            cell.querySelector(".queen-container").dataset.row,
        );
        const col = parseInt(
            cell.querySelector(".queen-container").dataset.col,
        );
        removeQueen(cell, row, col);
    });
}

// Event listeners
generateBtn.addEventListener("click", () => {
    const n = parseInt(gridSizeInput.value);
    generateChessboard(n);
});

gridSizeInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        generateBtn.click();
    }
});

document.getElementById("startBtn").addEventListener("click", () => {
    if (!isSolving && solvePermitted) {
        document.getElementById("solverStatus").textContent = "Solving...";
        solveNQueens();
    }
});

document.getElementById("pauseBtn").addEventListener("click", () => {
    isPaused = !isPaused;
    const btn = document.getElementById("pauseBtn");
    if (isPaused) {
        btn.textContent = "Resume";
        document.getElementById("solverStatus").textContent = "Paused";
        showInfo("⏸️ Solver paused. Click Resume to continue.", "error");
    } else {
        btn.textContent = "Pause";
        document.getElementById("solverStatus").textContent = "Solving...";
        showInfo("▶️ Solver resumed.", "success");
    }
});

document.getElementById("resetBtn").addEventListener("click", () => {
    isSolving = false;
    isPaused = false;
    solverSteps = 0;
    solutions = [];
    validPlacementCount = 0;
    invalidAttemptCount = 0;
    clearAllQueens();
    document.getElementById("pauseBtn").disabled = true;
    document.getElementById("pauseBtn").textContent = "Pause";
    document.getElementById("startBtn").disabled = false;
    document.getElementById("stepCount").textContent = "0";
    document.getElementById("solutionsCount").textContent = "0";
    document.getElementById("solverStatus").textContent = "Ready";
    showInfo("🔄 Board reset. Ready to solve!", "success");
});

document.getElementById("speedSlider").addEventListener("input", (e) => {
    solverSpeed = parseInt(e.target.value);
    document.getElementById("speedValue").textContent = solverSpeed + "ms";

    // Update active preset button
    const presetBtns = document.querySelectorAll(".preset-btn");
    presetBtns.forEach(btn => {
        btn.classList.remove("active");
        if (parseInt(btn.dataset.speed) === solverSpeed) {
            btn.classList.add("active");
        }
    });
});

// Handle preset buttons
document.querySelectorAll(".preset-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        const speed = parseInt(e.target.dataset.speed);
        document.getElementById("speedSlider").value = speed;
        solverSpeed = speed;
        document.getElementById("speedValue").textContent = speed + "ms";

        // Update button states
        document.querySelectorAll(".preset-btn").forEach(b => {
            b.classList.remove("active");
        });
        e.target.classList.add("active");
    });
    window.addEventListener("load", () => {
        generateChessboard(8);
    });
