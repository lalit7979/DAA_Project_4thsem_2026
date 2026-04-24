# N-Queens Solver - Advanced UI Visualization

An interactive web-based visualization of the **N-Queens Problem** using the **Backtracking Algorithm**. This project is part of a Design and Analysis of Algorithms (DAA) course at semester 4.

## Overview

The N-Queens problem is a classic algorithmic challenge where you must place N queens on an N×N chessboard such that no two queens attack each other. A queen can attack any piece in the same row, column, or diagonal.

This project provides a **real-time, animated visualization** of the backtracking algorithm solving the problem, allowing users to understand how the algorithm explores the solution space.

## Features

✨ **Interactive Visualization**

- Real-time animation of the backtracking algorithm
- Visual distinction between valid placements, invalid attempts, and explored cells
- Smooth queen placement and removal animations

🎮 **Full User Control**

- Adjustable board size (1-14 queens)
- Play/Pause/Reset functionality
- Adjustable animation speed (100ms - 2000ms)
- Live statistics tracking

📊 **Detailed Statistics Panel**

- Queens placed counter
- Step-by-step execution count
- Number of solutions found
- Solver status display

🎨 **Beautiful UI**

- Modern gradient design with glassmorphism effects
- Color-coded legend for different states
- Responsive design for all screen sizes
- Smooth animations and transitions

## How to Use

### 1. **Set Board Size**

- Enter a number between 1 and 14 in the "Board Size (N)" field
- Click "Generate Board" to create the chessboard

### 2. **Adjust Animation Speed** (Optional)

- Use the slider to set the animation speed
- Range: 100ms (fastest) to 2000ms (slowest)
- Default: 500ms

### 3. **Start the Solver**

- Click "Start Solver" to begin the visualization
- Watch the algorithm work through the solution space in real-time

### 4. **Control Playback**

- **Pause**: Temporarily halt the algorithm to examine current state
- **Resume**: Continue from where you paused
- **Reset**: Clear the board and start over

## Visual Legend

| Color              | Meaning                             |
| ------------------ | ----------------------------------- |
| 🟢 **Light Green** | Valid Queen Placement               |
| 🔴 **Red**         | Invalid Placement Attempt           |
| 🔵 **Purple**      | Exploring (Currently checking cell) |
| 🟡 **Orange**      | Queen on Board                      |

## Algorithm Details

### Algorithm Type: Backtracking

The solver uses the **Backtracking Algorithm** to find all possible solutions:

1. **Placement Phase**: Try to place a queen in each column
2. **Validation Phase**: Check if placement is safe (no conflicts in row/column/diagonals)
3. **Recursion Phase**: Move to the next column
4. **Backtrack Phase**: If stuck, remove the queen and try another position

### Time Complexity: O(N!)

- Worst case: Must explore all possible configurations
- Average case: Pruning significantly reduces exploration

### Space Complexity: O(N)

- Storage for board state and recursion stack

## Project Structure

```
n-queen_solver/
├── index.html           # Main HTML file with UI markup
├── styles.css           # Complete styling and animations
├── script.js            # Algorithm implementation and interactions
└── README.md            # This file
```

## File Details

### index.html

- Contains the UI structure
- Input controls for board size and speed
- Legend, statistics panel, and chessboard container
- Links to external CSS and JavaScript files

### styles.css

- Modern glassmorphic design
- Custom slider styling (gold pointer)
- Responsive media queries for all devices
- Smooth animations for queen placement/removal
- Cell highlight effects

### script.js

- N-Queens backtracking algorithm implementation
- DOM manipulation and animation logic
- Event listeners for user interactions
- Real-time statistics updates

## Customization

### Change Slider Pointer Color

Edit in `styles.css`:

```css
.speed-control input[type="range"]::-webkit-slider-thumb {
  background: #ffd700; /* Change this color */
}
```

### Adjust Animation Colors

Edit in `styles.css` to modify:

- `.legend-color.valid` - Valid placement color
- `.legend-color.invalid` - Invalid attempt color
- `.legend-color.neutral` - Exploring state color
- `.legend-color.queen` - Queen color

### Change Default Board Size

Edit in `script.js`:

```javascript
let currentGridSize = 8; // Change default size
```

## Browser Compatibility

✅ **Fully Supported**

- Chrome/Chromium (v90+)
- Firefox (v88+)
- Safari (v14+)
- Edge (v90+)

📱 **Mobile Friendly**

- Responsive design adapts to all screen sizes
- Touch-friendly controls
- Optimized for phones, tablets, and desktops

## Performance Optimization

The project includes several optimizations:

1. **DOM Update Batching**: Groups multiple DOM updates into single frame
2. **RequestAnimationFrame**: Syncs animations with browser refresh rate
3. **Efficient Data Structures**: Maps and arrays for fast lookups
4. **Minimal Reflows**: Reduces unnecessary browser layout calculations

## Learning Outcomes

By studying this project, you will understand:

✓ **Backtracking Algorithm**: Core recursion and exploration patterns
✓ **Algorithm Visualization**: Making algorithms tangible and understandable
✓ **Web Development**: HTML, CSS, JavaScript fundamentals
✓ **Performance**: Optimization techniques for smooth animations
✓ **Responsive Design**: Creating adaptable interfaces

## How the Algorithm Works (Step-by-Step)

1. **Start**: Begin with an empty board
2. **Try Placement**: Attempt to place a queen in the current column
3. **Check Safety**:
   - No queen in same row
   - No queen in same column
   - No queen on diagonals
4. **Move Forward**: If safe, move to next column
5. **Recursion**: Repeat for next column
6. **Backtrack**: If no safe position, remove queen and try previous position
7. **Found Solution**: When all queens are placed successfully, increment solution count
8. **Continue**: Explore all possible solutions

## Example Solutions

### 4-Queens Problem

One possible solution:

```
  0 1 2 3
0 . Q . .
1 . . . Q
2 Q . . .
3 . . Q .
```

### 8-Queens Problem

One of the 92 possible solutions exists and can be found by the algorithm.

## Known Limitations

- Maximum board size: 14 (performance constraint for very large N)
- Large N values (13-14) may take significant time to solve
- Browser memory limitations for extensive backtracking

## Future Enhancements

- Export solutions as image/PDF
- Multiple solution comparison
- Step-by-step execution mode
- Algorithm complexity calculator
- Comparison with other algorithms (dynamic programming, etc.)
- Sound effects for placements

## Resources & References

- [N-Queens Problem - Wikipedia](https://en.wikipedia.org/wiki/Eight_queens_puzzle)
- [Backtracking Algorithm - GeeksforGeeks](https://www.geeksforgeeks.org/backtracking-algorithms/)
- [Algorithm Visualization - MIT](https://ocw.mit.edu/)

## Author

Created as a Design and Analysis of Algorithms (DAA) project for 4th Semester.

## License

This project is open source and available for educational use.

---

**Enjoy visualizing the N-Queens problem! 👑♛**

For questions or improvements, feel free to contribute or reach out!
