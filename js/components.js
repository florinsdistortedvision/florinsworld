const elementsToAdd = [
    "include-top",
    "include-bottom"
]

elementsToAdd.forEach(element => {
    const newElement = document.createElement("include");
    newElement.className = element;
    document.body.append(newElement);
});

function main() {
    SetComponents();
}

document.addEventListener("DOMContentLoaded", main);

function GetCopyright() {
    const year = new Date().getFullYear();

    if (year === 2026) {
        return `© 2026 florinsdistortedvision.`;
    }
    else {
        return `© 2026 - ${year} florinsdistortedvision.`;
    }
}

function SetComponents() {
    const page = document.body.getAttribute("page");

    document.querySelectorAll("include").forEach(element => {
        switch (element.className) {
            case "include-top":
                const topElement = document.createElement("div");
                topElement.className = "top";
                topElement.innerHTML = `
                    <div class="left">
                        <img class="logo" src="../assets/fw-logo.svg" draggable="false" />

                        <div class="branding">
                            <p class="bold">florin's world</p>
                            <p>beautiful native</p>
                            <p>software</p>
                        </div>
                    </div>

                    <div class="right">
                        <a href="../index.html" selected=${page === "home"}>home</a>
                        <a href="../products/hora.html" selected=${page === "hora"}>hora player</a>
                        <a href="../perks.html" selected=${page === "perks"}>owner's perks</a>
                        <a href="../news.html" selected=${page === "news"}>news</a>
                        <a href="../contact.html" selected=${page === "contact"}>contact</a>
                    </div>
                `
                element.append(topElement);
                break;

                const separatorElement = document.createElement("div");
                separatorElement.className = "section-separator";
                element.append(separatorElement);
                break;
            case "include-bottom":
                const bottomElement = document.createElement("div");
                bottomElement.className = "footer";
                bottomElement.innerHTML = `
                    <div class="left">
                        <div class="section">
                            <p>information</p>

                            <a href="../news.html">news</a>
                            <a href="../contact.html">contact</a>
                        </div>

                        <div class="section">
                            <p>florin's world products</p>

                            <a href="../products/hora.html">hora player</a>
                            <a href="../products/hora-guide.html">hora user guide</a>
                            <a href="../perks.html">owner's perks</a>
                        </div>
                    </div>

                    <div class="right">
                        <h2>florin's world</h2>
                        <h4>beautiful native software</h4>

                        <div class="links">
                            <a href="https://github.com/florinsdistortedvision">github</a>
                            <a href="https://twitter.com/florinsvision">x/twitter</a>
                            <a href="mailto:florinvoicu11@gmail.com">email</a>
                        </div>

                        <p class="copyright">${GetCopyright()}</p>
                    </div>
                `;

                document.body.append(bottomElement);
                break;
        }
    });
}