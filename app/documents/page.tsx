import Link from "next/link";

export default function documentlist() {
  return (
    <div>
        <h1 className="text-xl font-semibold">帳票一覧</h1>
        <fieldset className="fieldset">
        <legend className="fieldset-legend">Page title</legend>
        <input type="text" className="input" placeholder="My awesome page" />
        <p className="label">You can edit page title later on from settings</p>
        </fieldset>
    </div>
  );
}


