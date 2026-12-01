const saved = JSON.parse(localStorage.getItem("calendar-state") || "{}");

const reset = document.querySelector(".reset");

reset.addEventListener("click", () => {
    localStorage.removeItem("calendar-state");
    window.location.reload();
})




document.querySelectorAll(".calendar-item").forEach((item) => {
    const door = item.querySelector(".door");
    const state = saved[item.dataset.id];

    if (state) {
        item.classList.toggle("opened", state.opened);

        const decos = item.querySelectorAll(".deco");
        const decoStates = state.decos ?? [state];

        decoStates.forEach((decoState, index) => {
            const deco = decos[index];
            if (!deco) return;

            deco.style.left = `${decoState.left}px`;
            deco.style.top = `${decoState.top}px`;
            deco.style.width = `${decoState.width}px`;
            deco.style.height = `${decoState.height}px`;
        });
    }

    door.addEventListener("click", () => {
        item.classList.toggle("opened");
        saveState(item);
    });
});

function saveState(item) {
    saved[item.dataset.id] = {
        opened: item.classList.contains("opened"),
        decos: [...item.querySelectorAll(".deco")].map((deco) => ({
            left: deco.offsetLeft,
            top: deco.offsetTop,
            width: deco.offsetWidth,
            height: deco.offsetHeight
        }))
    };

    localStorage.setItem("calendar-state", JSON.stringify(saved));
}


// -------------------------------------------------------------- //

document.querySelectorAll(".deco-image").forEach((decoImage) => {
    let startX = 0;
    let startY = 0;
    const deco = decoImage.parentElement;

    decoImage.addEventListener("mousedown", (event) => {
        startX = event.clientX;
        startY = event.clientY;

        document.addEventListener("mousemove", mouseMove);
        document.addEventListener("mouseup", mouseUp, { once: true });
    });

    function mouseMove(event) {
        const changeX = event.clientX - startX;
        const changeY = event.clientY - startY;

        deco.style.left = `${deco.offsetLeft + changeX}px`;
        deco.style.top = `${deco.offsetTop + changeY}px`;

        startX = event.clientX;
        startY = event.clientY;
    }

    function mouseUp() {
        document.removeEventListener("mousemove", mouseMove);
        saveState(deco.closest(".calendar-item"));
    }
});

// -------------------------------------------------------------- //

document.querySelectorAll(".resize").forEach((resize) => {
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;
    const deco = resize.parentElement;

    resize.addEventListener("mousedown", (event) => {
        event.preventDefault();
        
        startX = event.clientX;
        startY = event.clientY;
        startWidth = deco.offsetWidth;
        startHeight = deco.offsetHeight;

        document.addEventListener("mousemove", mouseMove);
        document.addEventListener("mouseup", mouseUp, { once: true });
    });

    function mouseMove(event) {
            const changeX = event.clientX - startX;
            const changeY = event.clientY - startY;
            const aspectRatio = startWidth / startHeight;

            const widthFromX = startWidth + changeX;
            const heightFromY = startHeight + changeY;

            const newWidth = Math.max(
                10,
                Math.abs(changeX) >= Math.abs(changeY) * aspectRatio
                    ? widthFromX
                    : heightFromY * aspectRatio
            );

            deco.style.width = `${newWidth}px`;
            deco.style.height = `${newWidth / aspectRatio}px`;
    }

    function mouseUp() {
        document.removeEventListener("mousemove", mouseMove);
        saveState(deco.closest(".calendar-item"));
    }
});

