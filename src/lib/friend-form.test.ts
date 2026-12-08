import { describe, expect, it } from "vitest";
import { parseFriendHandle } from "./friend-form";
import { t } from "./i18n";

describe("parseFriendHandle", () => {
  it("accepts a plain username", () => {
    expect(parseFriendHandle("maya_moves")).toEqual({ ok: true, username: "maya_moves" });
  });

  it("strips @, spaces and capitals", () => {
    expect(parseFriendHandle("  @MayaMoves ")).toEqual({ ok: true, username: "mayamoves" });
    expect(parseFriendHandle("@@maya")).toEqual({ ok: true, username: "maya" });
  });

  it("asks for something when empty", () => {
    expect(parseFriendHandle("")).toEqual({ ok: false, error: t.friends.errors.empty });
    expect(parseFriendHandle(" @ ")).toEqual({ ok: false, error: t.friends.errors.empty });
    expect(parseFriendHandle(null)).toEqual({ ok: false, error: t.friends.errors.empty });
  });

  it("rejects things that can't be a username, including emails", () => {
    for (const bad of ["ab", "maya.moves", "maya@test.dev", "a".repeat(21), "maya moves"]) {
      expect(parseFriendHandle(bad)).toEqual({ ok: false, error: t.friends.errors.format });
    }
  });
});
