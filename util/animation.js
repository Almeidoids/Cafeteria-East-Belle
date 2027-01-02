import styles from "../style/animation.module.css";

export function fadeInAndOutAnimation(toAppear, toDisappear) {
    toDisappear.classList.remove(styles.appear);
    toDisappear.classList.add(styles.disappear);

    setTimeout(() => {
        toDisappear.style.display = "none";
        toAppear.style.display = "flex";
        toAppear.classList.remove(styles.disappear);
        toAppear.classList.add(styles.appear);
    }, 500)
}