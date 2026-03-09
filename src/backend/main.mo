import Array "mo:core/Array";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module CompareContentItem {
    public func compareByTime(item1 : Data.ContentItem, item2 : Data.ContentItem) : Order.Order {
      Int.compare(item1.uploadedAt, item2.uploadedAt);
    };
  };

  module Data {
    public type Subject = {
      id : Nat;
      name : Text;
      classLevel : Text; // "9", "10", or "11"
      description : Text;
    };

    public type ContentItem = {
      id : Nat;
      title : Text;
      description : Text;
      file : Storage.ExternalBlob;
      fileType : Text;
      subjectId : Nat;
      classLevel : Text;
      uploadedAt : Int;
    };

    public type State = {
      var nextSubjectId : Nat;
      var nextContentItemId : Nat;
      subjects : Map.Map<Nat, Subject>;
      contentItems : Map.Map<Nat, ContentItem>;
    };

    public func newState() : State {
      {
        var nextSubjectId = 1;
        var nextContentItemId = 1;
        subjects = Map.empty<Nat, Subject>();
        contentItems = Map.empty<Nat, ContentItem>();
      };
    };

    public func getNextSubjectId(state : State) : Nat {
      let id = state.nextSubjectId;
      state.nextSubjectId += 1;
      id;
    };

    public func getNextContentItemId(state : State) : Nat {
      let id = state.nextContentItemId;
      state.nextContentItemId += 1;
      id;
    };
  };

  module Errors {
    public type CreateSubjectError = {
      #duplicateSubject;
      #systemError : Text;
    };

    public type CreateContentItemError = {
      #subjectNotFound;
      #systemError : Text;
    };

    public type UpdateSubjectError = {
      #notFound;
      #duplicateSubject;
      #systemError : Text;
    };

    public type UpdateContentItemError = {
      #notFound;
      #systemError : Text;
    };

    public type DeleteSubjectError = { #notFound };

    public type DeleteContentItemError = { #notFound };

    public type GetContentItemError = { #notFound };

    public type GetSubjectError = { #notFound };

    public type UpdateContentItemRequest = {
      id : Nat;
      title : Text;
      description : Text;
      newFileKey : ?Text;
      fileType : Text;
      subjectId : Nat;
      classLevel : Text;
    };

    public type UpdateSubjectRequest = {
      id : Nat;
      name : Text;
      classLevel : Text;
      description : Text;
    };
  };

  public type Subject = Data.Subject;
  public type ContentItem = Data.ContentItem;
  public type UserProfile = {
    name : Text;
  };

  // Global state
  let state = Data.newState();

  // Mixins
  let accessControlState = AccessControl.initState();

  include MixinStorage();
  include MixinAuthorization(accessControlState);

  // User profiles storage
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Seed default subjects
  private func seedDefaultSubjects() {
    let defaultSubjects = [
      ("Math", "9", "Mathematics for Class 9"),
      ("Science", "9", "Science for Class 9"),
      ("English", "9", "English for Class 9"),
      ("Social Studies", "9", "Social Studies for Class 9"),
      ("Math", "10", "Mathematics for Class 10"),
      ("Science", "10", "Science for Class 10"),
      ("English", "10", "English for Class 10"),
      ("Social Studies", "10", "Social Studies for Class 10"),
      ("Math", "11", "Mathematics for Class 11"),
      ("Science", "11", "Science for Class 11"),
      ("English", "11", "English for Class 11"),
      ("Social Studies", "11", "Social Studies for Class 11"),
    ];

    for ((name, classLevel, description) in defaultSubjects.vals()) {
      let subject : Subject = {
        id = Data.getNextSubjectId(state);
        name;
        classLevel;
        description;
      };
      state.subjects.add(subject.id, subject);
    };
  };

  // Initialize with default subjects
  seedDefaultSubjects();

  // Admin-only: Add Subject
  public shared ({ caller }) func addSubject(
    name : Text,
    classLevel : Text,
    description : Text,
  ) : async { #ok : Subject; #err : Errors.CreateSubjectError } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add subjects");
    };

    // Check for duplicate
    for (s in state.subjects.values()) {
      if (s.name == name and s.classLevel == classLevel) {
        return #err(#duplicateSubject);
      };
    };

    let subject : Subject = {
      id = Data.getNextSubjectId(state);
      name;
      classLevel;
      description;
    };

    state.subjects.add(subject.id, subject);
    #ok subject;
  };

  // Admin-only: Update Subject
  public shared ({ caller }) func updateSubject(
    id : Nat,
    name : Text,
    classLevel : Text,
    description : Text,
  ) : async { #ok : Subject; #err : Errors.UpdateSubjectError } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update subjects");
    };

    switch (state.subjects.get(id)) {
      case null { #err(#notFound) };
      case (?existing) {
        // Check for duplicate (excluding current subject)
        for (s in state.subjects.values()) {
          if (s.id != id and s.name == name and s.classLevel == classLevel) {
            return #err(#duplicateSubject);
          };
        };

        let updated : Subject = {
          id;
          name;
          classLevel;
          description;
        };

        state.subjects.add(id, updated);
        #ok updated;
      };
    };
  };

  // Admin-only: Delete Subject
  public shared ({ caller }) func deleteSubject(id : Nat) : async { #ok : (); #err : Errors.DeleteSubjectError } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete subjects");
    };

    switch (state.subjects.get(id)) {
      case null { #err(#notFound) };
      case (?_) {
        if (state.subjects.containsKey(id)) {
          state.subjects.remove(id);
          #ok ();
        } else {
          #err(#notFound);
        };
      };
    };
  };

  // Admin-only: Upload Content Item
  public shared ({ caller }) func uploadContentItem(
    title : Text,
    description : Text,
    file : Storage.ExternalBlob,
    fileType : Text,
    subjectId : Nat,
    classLevel : Text,
  ) : async { #ok : ContentItem; #err : Errors.CreateContentItemError } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can upload content items");
    };

    // Validate subject existence
    if (state.subjects.get(subjectId) == null) {
      return #err(#subjectNotFound);
    };

    var uploadedAt = Time.now();
    let contentItem = {
      id = Data.getNextContentItemId(state);
      title;
      description;
      file;
      fileType;
      subjectId;
      classLevel;
      uploadedAt;
    };

    state.contentItems.add(contentItem.id, contentItem);
    #ok contentItem;
  };

  // Admin-only: Update Content Item
  public shared ({ caller }) func updateContentItem(
    id : Nat,
    title : Text,
    description : Text,
    file : ?Storage.ExternalBlob,
    fileType : Text,
    subjectId : Nat,
    classLevel : Text,
  ) : async { #ok : ContentItem; #err : Errors.UpdateContentItemError } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update content items");
    };

    switch (state.contentItems.get(id)) {
      case null { #err(#notFound) };
      case (?existing) {
        let updatedFile = switch (file) {
          case null { existing.file };
          case (?newFile) { newFile };
        };

        let updated : ContentItem = {
          id;
          title;
          description;
          file = updatedFile;
          fileType;
          subjectId;
          classLevel;
          uploadedAt = existing.uploadedAt;
        };

        state.contentItems.add(id, updated);
        #ok updated;
      };
    };
  };

  // Admin-only: Delete Content Item
  public shared ({ caller }) func deleteContentItem(id : Nat) : async { #ok : (); #err : Errors.DeleteContentItemError } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete content items");
    };

    switch (state.contentItems.get(id)) {
      case null { #err(#notFound) };
      case (?_) {
        if (state.contentItems.containsKey(id)) {
          state.contentItems.remove(id);
          #ok ();
        } else {
          #err(#notFound);
        };
      };
    };
  };

  // Public Query: Get All Subjects
  public query func getAllSubjects() : async [Subject] {
    let list = List.empty<Subject>();
    for (s in state.subjects.values()) {
      list.add(s);
    };
    list.toArray();
  };

  // Public Query: Get Subjects by Class Level
  public query func getSubjectsByClassLevel(classLevel : Text) : async [Subject] {
    let list = List.empty<Subject>();
    for (s in state.subjects.values()) {
      if (s.classLevel == classLevel) {
        list.add(s);
      };
    };
    list.toArray();
  };

  // Public Query: Get Content Items by Subject
  public query func getContentItemsBySubject(subjectId : Nat) : async [ContentItem] {
    let list = List.empty<ContentItem>();
    for (c in state.contentItems.values()) {
      if (c.subjectId == subjectId) {
        list.add(c);
      };
    };
    list.toArray();
  };

  // Public Query: Get Content Items by Class Level
  public query func getContentItemsByClassLevel(classLevel : Text) : async [ContentItem] {
    let list = List.empty<ContentItem>();
    for (c in state.contentItems.values()) {
      if (c.classLevel == classLevel) {
        list.add(c);
      };
    };
    list.toArray();
  };

  // Public Query: Get Single Content Item by ID
  public query func getContentItemById(id : Nat) : async { #ok : ContentItem; #err : Errors.GetContentItemError } {
    switch (state.contentItems.get(id)) {
      case null { #err(#notFound) };
      case (?item) { #ok item };
    };
  };

  // Public Query: Get Single Subject by ID
  public query func getSubjectById(id : Nat) : async { #ok : Subject; #err : Errors.GetSubjectError } {
    switch (state.subjects.get(id)) {
      case null { #err(#notFound) };
      case (?subject) { #ok subject };
    };
  };

  // Admin-only test utility
  public shared ({ caller }) func createContentItemTest(
    title : Text,
    description : Text,
    file : Storage.ExternalBlob,
    fileType : Text,
    subjectId : Nat,
    classLevel : Text,
    uploadedAt : Int,
  ) : async ContentItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can use test utilities");
    };

    let contentItem : ContentItem = {
      id = Data.getNextContentItemId(state);
      title;
      description;
      file;
      fileType;
      subjectId;
      classLevel;
      uploadedAt;
    };
    state.contentItems.add(contentItem.id, contentItem);
    contentItem;
  };
};
