package com.district4.commerce.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PasswordUtilsTest {

    @Test
    void hash_neverContainsPlaintextAndVerifies() {
        String stored = PasswordUtils.hash("correct horse");

        assertThat(stored).doesNotContain("correct horse");
        assertThat(PasswordUtils.verify("correct horse", stored)).isTrue();
        assertThat(PasswordUtils.verify("wrong", stored)).isFalse();
    }

    @Test
    void hash_usesAFreshSaltEachTime() {
        assertThat(PasswordUtils.hash("same")).isNotEqualTo(PasswordUtils.hash("same"));
    }

    @Test
    void verify_rejectsMalformedStoredValues() {
        assertThat(PasswordUtils.verify("x", "plaintext")).isFalse();
        assertThat(PasswordUtils.verify("x", "1:%%%:%%%")).isFalse();
        assertThat(PasswordUtils.verify("x", null)).isFalse();
    }
}
