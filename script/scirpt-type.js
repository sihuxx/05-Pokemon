// HTML 리스트 가져오기
const list = document.getElementById("list");
const loadingAni = document.querySelector(".loading-ani");
const startBtn = document.querySelector(".start-btn");
const typeBtn = document.querySelectorAll(".type-btn");
const header = document.querySelector("header");
let allPokemon = [];

startBtn.addEventListener("click", () => {
  loadingAni.style.animation = "loadDelete 1s forwards";
  document.body.style.overflow = "auto";
});

// 포켓몬 목록 API 호출
fetch("https://pokeapi.co/api/v2/pokemon?limit=300")
  .then((res) => res.json()) // JSON으로 변환
  .then((data) => {
    // 다음 단계 전달 -> data에서

    // map()으로 각 포켓몬 상세 정보 fetch -> promise 배열 생성
    const promises = data.results.map((p) =>
      fetch(p.url) // 긱 포켓몬 상세 정보 fetch -> promise 반환
        .then((res) => res.json()) // JSON 변환 -> promise 반환
        .then((pokemon) =>
          fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemon.name}`) // species API -> promise 반환
            .then((res) => res.json()) // JSON 변환 -> promise 반환
            .then((species) => {
              // 다음 단계 전달 -> species에서
              const koreanName =
                species.names.find((n) => n.language.name === "ko")?.name ||
                pokemon.name; // 포켓몬 한국어 이름 찾기
              const koreanText =
                species.flavor_text_entries.find(
                  (n) => n.language.name === "ko"
                )?.flavor_text || ""; // 포켓몬 한국어 설명 찾기

              // 포켓몬 정보를 객체로 반환
              // -> 이 객체가 promise 배열의 각 요소가 됨
              return {
                id: pokemon.id, // 포켓몬 번호
                types: pokemon.types.map((t) => t.type.name), // 타입
                img: pokemon.sprites.front_default, // 이미지
                name: koreanName, // 포켓몬 한국어 이름
                text: koreanText, // 포켓몬 한국어 설명
              };
            })
        )
    );

    // Promise.all → 모든 fetch 완료 후 배열 반환
    // -> allPokemon : Promise 배열이 다 resolved 된 후 실제 데이터 배열
    Promise.all(promises).then((pokemons) => {
      allPokemon = pokemons.sort((a, b) => a.id - b.id); // sort를 통한 아이디 순 오름차순 정렬
      renderPokemon(allPokemon);
    });
  });

function renderPokemon(pokemonArray) {
  list.innerHTML = "";

  // DOM에 표시
  pokemonArray.forEach((p) => {
    const card = document.createElement("div"); // 카드 요소 생성
    card.classList.add("card");

    const id = document.createElement("h3"); // 포켓몬 번호 요소 생성
    id.textContent = p.id;

    // const type = document.createElement('h6'); // 타입 요소 생성
    // type.textContent = p.types.join(', ');

    const img = document.createElement("img"); // 이미지 요소 생성
    img.src = p.img;

    const name = document.createElement("h1"); // 이름 요소 생성
    name.textContent = p.name;

    const text = document.createElement("p"); // 설명 요소 생성
    text.textContent = p.text;

    const typeWrapper = document.createElement("div");
    p.types.forEach((tp) => {
      const typeName = document.createElement("h6");
      typeName.textContent = tp;

      switch (tp) {
        case "grass":
          typeName.style.color = "rgb(124, 192, 13)";
          break;
        case "fire":
          typeName.style.color = "rgb(255, 52, 52)";
          break;
        case "water":
          typeName.style.color = "rgb(0, 110, 255)";
          break;
        case "electric":
          typeName.style.color = "rgb(241, 185, 0)";
          break;
        case "poison":
          typeName.style.color = "rgb(122, 0, 138)";
          break;
        case "nomal":
          typeName.style.color = "gray";
          break;
        default:
          typeName.style.color = "black";
      }

      typeWrapper.appendChild(typeName);
    });

    card.append(id, typeWrapper, img, name, text); // 카드 안에 요소 전부 넣기
    list.appendChild(card); // 화면 리스트에 카드 grid로 추가
  });
}

typeBtn.forEach((btn) => {
  btn.addEventListener("click", () => {
    const typeClass = btn.classList[1];

    if (typeClass === "all") {
      renderPokemon(allPokemon);
    } else {
      const filter = allPokemon.filter((p) => p.types.includes(typeClass));
      renderPokemon(filter);
    }
  });
});

window.addEventListener("scroll", () => {
  if (scrollY > 80) {
    header.style.backgroundColor = "rgba(0, 0, 0, 0.15)";
    typeBtn.forEach((t) => {
      t.style.backgroundColor = "rgba(0, 0, 0, 0.15)";
    });
  } else {
    header.style.backgroundColor = "";
    typeBtn.forEach((t) => {
      t.style.backgroundColor = "";
    });
  }
});

// fetch → 서버에서 데이터를 가져오는 함수, 항상 Promise 반환

// then → Promise가 완료된 후 실행되는 함수 (다음 단계 전환)

// Promise → 비동기 작업 결과를 약속하는 객체, 성공/실패 상태 존재

// Promise.all → 배열 안 모든 Promise가 완료될 때까지 기다린 후 결과 배열 반환

// map → 배열을 반복하면서 새 배열을 반환

// sort → 배열 정렬 함수, (a,b)=>a.id-b.id → 오름차순 정렬
