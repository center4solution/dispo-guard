require_relative "../lib/dispo_guard"

RSpec.describe DispoGuard do
  it "detects default domains" do
    expect(described_class.disposable?("user@mailinator.com")).to be true
    expect(described_class.disposable?(" USER@Yopmail.com ")).to be true
    expect(described_class.disposable?("a@sub.guerrillamail.com")).to be true
    expect(described_class.disposable?("user@gmail.com")).to be false
    expect(described_class.disposable?(nil)).to be false
  end

  it "supports include and exclude" do
    c = DispoGuard::Checker.new(include: ["@SpamDomain.xyz"], exclude: ["33mail.com"])
    expect(c.disposable?("a@spamdomain.xyz")).to be true
    expect(c.disposable?("a@33mail.com")).to be false
    expect(described_class.disposable?("a@x.com", include: ["x.com"], exclude: ["x.com"])).to be false
  end
end
