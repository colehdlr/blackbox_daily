// Thanks to [[https://www.xjavascript.com/blog/javascript-generate-unique-number-based-on-string/#sdbm-hash-optimized-for-distribution]] for this function
function sdbmHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + (hash << 6) + (hash << 16) - hash; 
  }
  return hash >>> 0;
}

function cellToKey(x, y) {
    return x.toString() + y.toString();
}

function getBallKey(seed, seedX, seedY) {
    return cellToKey(sdbmHash(seed + seedX) % 8,
                     sdbmHash(seed + seedY) % 8
    );
}

function sendRay(x, y) {
    console.log("Sending ray: ", x, y);
}

function toggleBall(x, y) {
    console.log("Toggling ball: ", x, y);
}

const boxSize = 8;
const date = new Date().toLocaleDateString();

const balls = new Set();
const seeds = [{x: 'blue',  y: 'green' },
               {x: 'red',   y: 'orange'},
               {x: 'pink',  y: 'purple'},
               {x: 'black', y: 'gray'  }];

for (const seed of seeds) {
    let key = getBallKey(date, seed.x, seed.y);

    // In case of overlap
    let i = 0;
    while(balls.has(key)) {
        key = getBallKey(date + i.toString(), seed.x, seed.y);
        i++;
    }
        
    balls.add(key);
}

for (let y = -1; y < boxSize + 1; y++) {
    const tableRow = document.createElement("tr");

    for (let x = -1; x < boxSize + 1; x++) {
        const tableData = document.createElement("td");
        tableData.innerHTML = " ";

        if (x == -1      && (y == -1 || y == boxSize) ||
            x == boxSize && (y == -1 || y == boxSize)) {
            tableData.className = "hidden";
        }
        else if (x == -1 || x == boxSize ||
            y == -1 || y == boxSize) {
            tableData.className = "ray";
            tableData.addEventListener("click", function(){ sendRay(x, y); });
        }
        else {
            if (balls.has(cellToKey(x, y))) {
                tableData.innerHTML = "o";
            }
            tableData.className = "cell";
            tableData.addEventListener("click", function(){ toggleBall(x, y); });
        }

        tableRow.appendChild(tableData);
    }
    
    document.getElementById("game").appendChild(tableRow);
}
